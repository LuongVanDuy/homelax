import { CmsBadge as Chip, CmsDialog, CmsDialogColumns, CmsFacts, CmsLinkRow, CmsPanel } from '../../../components/cms';
import { Button, Stack, Typography } from '@mui/material';
import { CalendarDays, Copy, ExternalLink, HandCoins, ReceiptText } from 'lucide-react';
import type { CommissionHistoryItem } from '@tinyhouse/contracts';
import { SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { toast } from '../../../lib/toast';
import { useRecordDialogs } from '../../cms/recordDialogs';
import { customerSourceLabel } from '../customerSource';
import type { ContactSummary } from '../contact.types';
import { displayRecordedDate } from '../contactPresentation';
import { useBookingsPageQuery } from '../../bookings/api';
import { useDealsPageQuery } from '../../deals/api';
import { getDealStage } from '../../deals/dealPresentation';
import { useAssignCollaboratorTypeMutation, useCollaboratorTypesQuery, useCommissionCollaboratorsQuery } from '../../commission-config/api';
import { useCommissionHistoryQuery } from '../../commission-ledger/api';

function when(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function money(value: number | null) {
  if (value === null) return 'Chưa xác định số tiền';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

function commissionState(item: CommissionHistoryItem) {
  if (item.reviewRequired) return { label: 'Cần kiểm tra', color: 'warning' as const };
  if (item.status === 'blocked_no_collaborator_type') {
    return { label: 'Chưa phân loại CTV', color: 'warning' as const };
  }
  if (item.status === 'blocked_no_policy') {
    return { label: 'Chưa có mức hoa hồng', color: 'warning' as const };
  }
  if (item.status === 'blocked_no_collaborator') {
    return { label: 'Thiếu CTV', color: 'warning' as const };
  }
  if (item.commissionAmount === null) {
    return { label: 'Chờ xác định số tiền', color: 'info' as const };
  }
  if (item.commissionAmount === 0) {
    return { label: 'Không phát sinh chi trả', color: 'default' as const };
  }
  if (item.paymentStatus === 'paid') return { label: 'Đã thanh toán', color: 'success' as const };
  if (item.withdrawalRequestedAt) return { label: 'Đã yêu cầu rút', color: 'warning' as const };
  return { label: 'Chờ thanh toán', color: 'info' as const };
}

export function ContactDetailsDialog({
  contact,
  canCreateBooking = false,
  canCreateDirectDeal = false,
  onClose,
}: {
  contact: ContactSummary;
  canCreateBooking?: boolean;
  canCreateDirectDeal?: boolean;
  onClose: () => void;
}) {
  const records = useRecordDialogs();
  const isCustomer = 'sourceType' in contact;
  const isCollaborator = !isCustomer;

  const bookingsQuery = useBookingsPageQuery({
    page: 1,
    pageSize: 100,
    search: '',
    customerId: isCustomer ? contact.id : '',
    status: '',
    building: '',
    dateFrom: '',
    dateTo: '',
    assignee: '',
    sort: 'createdAt',
    order: 'desc',
  }, isCustomer);

  const dealsQuery = useDealsPageQuery({
    page: 1,
    pageSize: 100,
    search: '',
    customerId: isCustomer ? contact.id : '',
    bookingId: '',
    lifecycleStatus: '',
    rentalSchedule: '',
    rentalDateFrom: '',
    rentalDateTo: '',
    sort: 'createdAt',
    order: 'desc',
  }, isCustomer);

  const commissionCollaboratorsQuery = useCommissionCollaboratorsQuery(isCollaborator);
  const collaboratorTypesQuery = useCollaboratorTypesQuery(isCollaborator);
  const assignTypeMutation = useAssignCollaboratorTypeMutation();
  const commissionHistoryQuery = useCommissionHistoryQuery({
    page: 1,
    pageSize: 5,
    search: '',
    status: '',
    review: '',
    workflow: '',
    collaboratorId: isCollaborator ? contact.id : '',
    sort: 'eligibleAt',
    order: 'desc',
  }, isCollaborator);

  const recorded = 'ageRecordedAt' in contact ? displayRecordedDate(contact.ageRecordedAt) : '';
  const sourceRecorded = 'sourceRecordedAt' in contact && contact.sourceRecordedAt
    ? when(contact.sourceRecordedAt)
    : '';

  const bookings = bookingsQuery.data?.items || [];
  const deals = dealsQuery.data?.items || [];
  const timeline = isCustomer ? [
    ...bookings.map((booking) => ({
      key: `booking-${booking.id}`,
      at: booking.updatedAt || booking.createdAt || booking.appointmentAt || '',
      title: 'Lịch xem phòng',
      status: booking.status,
      subtitle: [booking.buildingCode, booking.roomNumber, booking.roomTypeName].filter(Boolean).join(' · ') || 'Chưa chọn phòng',
      target: 'booking' as const,
      id: booking.id,
    })),
    ...deals.map((deal) => {
      const stage = getDealStage(deal);
      return {
        key: `deal-${deal.id}`,
        at: deal.updatedAt || deal.createdAt || '',
        title: 'Giao dịch thuê',
        status: stage.label,
        subtitle: `${deal.buildingCode} · ${deal.roomUnitCode}`,
        target: 'deal' as const,
        id: deal.id,
      };
    }),
  ].sort((a, b) => String(b.at).localeCompare(String(a.at))) : [];

  const collaborator = isCollaborator
    ? (commissionCollaboratorsQuery.data || []).find((item) => item.id === contact.id)
    : undefined;
  const activeTypes = (collaboratorTypesQuery.data || []).filter((item) => !item.archivedAt);
  const recentCommissions = commissionHistoryQuery.data?.items || [];
  const commissionCount = commissionHistoryQuery.data?.pagination.total || 0;

  const updateCollaboratorType = async (collaboratorTypeId: string) => {
    if (!isCollaborator || assignTypeMutation.isPending) return;
    try {
      await assignTypeMutation.mutateAsync({
        id: contact.id,
        value: { collaboratorTypeId: collaboratorTypeId || null },
      });
      toast.success('Đã cập nhật loại cộng tác viên.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật loại cộng tác viên.');
    }
  };

  const copyAffiliateToken = async () => {
    if (!collaborator?.affiliateToken) return;
    try {
      await navigator.clipboard.writeText(collaborator.affiliateToken);
      toast.success('Đã sao chép mã giới thiệu.');
    } catch {
      toast.error('Không sao chép được mã giới thiệu.');
    }
  };

  return <CmsDialog
    title={contact.name}
    badge={contact.archivedAt ? <Chip label="Đã lưu trữ" /> : undefined}
    subtitle={[contact.phone, contact.email].filter(Boolean).join(' · ') || 'Chưa có thông tin liên hệ'}
    onClose={onClose}
    footer={<>
      <Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>
      {isCustomer && canCreateDirectDeal && <Button variant="outlined" color="secondary" onClick={() => records.open({ type: 'createDeal', customerId: contact.id })}>Tạo giao dịch</Button>}
      {isCustomer && canCreateBooking && <Button variant="contained" onClick={() => records.open({ type: 'createBooking', customerId: contact.id })}>Tạo lịch xem</Button>}
    </>}
  >
    <CmsDialogColumns
      main={isCustomer ? <CmsPanel title="Lịch xem và giao dịch" flush>
        {bookingsQuery.isPending || dealsQuery.isPending ? <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2 }}>Đang tải…</Typography>
          : bookingsQuery.isError || dealsQuery.isError ? <Typography variant="body2" color="error" sx={{ px: 2, pb: 2 }}>Chưa tải được lịch sử của khách.</Typography>
          : !timeline.length ? <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2 }}>Khách chưa có lịch xem hoặc giao dịch.</Typography>
          : timeline.map((item) => <CmsLinkRow key={item.key} divider icon={item.target === 'booking' ? CalendarDays : ReceiptText}
            title={`${item.title} · ${item.subtitle}`} caption={when(item.at)} trailing={<Chip label={item.status} />}
            onClick={() => records.open({ type: item.target, id: item.id })} />)}
      </CmsPanel> : <CmsPanel title={`Hoa hồng gần đây (${commissionCount})`} flush action={<Button size="small" color="secondary" component="a" target="_blank" rel="noopener"
        href={`/cms/commission-history?collaborator=${encodeURIComponent(contact.id)}`} endIcon={<ExternalLink size={14} />}>Mở trang hoa hồng</Button>}>
        {commissionHistoryQuery.isPending ? <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2 }}>Đang tải…</Typography>
          : !recentCommissions.length ? <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2 }}>Chưa có khoản hoa hồng nào.</Typography>
          : recentCommissions.map((item) => {
            const state = commissionState(item);
            return <CmsLinkRow key={item.id} divider icon={HandCoins} title={money(item.commissionAmount)}
              caption={[item.customerName, `${item.buildingCode || item.buildingName} · ${item.roomUnitCodeSnapshot}`, when(item.eligibleAt)].filter(Boolean).join(' · ')}
              trailing={<Chip label={state.label} color={state.color} />} onClick={() => records.open({ type: 'deal', id: item.dealId })} />;
          })}
      </CmsPanel>}
      side={<>
        {isCollaborator && <CmsPanel title="Giới thiệu khách">
          <Stack spacing={2}>
            <SearchSelect label="Loại cộng tác viên" value={collaborator?.collaboratorTypeId || ''} currentLabel={collaborator?.collaboratorTypeName || undefined}
              options={activeTypes.map((type) => ({ id: type.id, label: type.name }))} placeholder="Chưa phân loại" emptyText="Chưa có loại CTV"
              disabled={commissionCollaboratorsQuery.isPending || assignTypeMutation.isPending} onChange={(id) => void updateCollaboratorType(id)} />
            {collaborator?.affiliateToken && <Button variant="outlined" color="secondary" startIcon={<Copy size={16} />} onClick={() => void copyAffiliateToken()}>Sao chép mã giới thiệu</Button>}
          </Stack>
        </CmsPanel>}
        <CmsPanel title="Thông tin">
          <CmsFacts items={[
            { label: 'Điện thoại', value: contact.phone && <a href={`tel:${contact.phone}`} style={{ color: 'inherit' }}>{contact.phone}</a> },
            { label: 'Email', value: contact.email },
            { label: 'Địa chỉ', value: contact.address },
            { label: 'Tuổi', value: 'age' in contact && contact.age !== null ? `${contact.age}${recorded ? ` (ghi nhận ${recorded})` : ''}` : '' },
            { label: 'Nguồn', value: 'sourceType' in contact ? customerSourceLabel(contact.sourceType, contact.sourceChannel) || 'Chưa ghi nhận' : '' },
            { label: 'Ngày ghi nhận', value: sourceRecorded },
            { label: 'Người phụ trách', value: 'account' in contact ? contact.account?.managerName || (contact.account?.managed ? 'Chưa phân công' : '') : '' },
            { label: 'Tài khoản', value: contact.userId ? 'Đã có tài khoản' : 'Chưa có tài khoản' },
            { label: 'Ghi chú', value: contact.notes },
          ]} />
        </CmsPanel>
      </>}
    />
  </CmsDialog>;
}
