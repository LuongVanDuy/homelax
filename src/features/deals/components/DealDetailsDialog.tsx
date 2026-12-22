import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { CalendarDays, ExternalLink, UserRound } from 'lucide-react';
import type { DealSummary } from '@tinyhouse/contracts';
import { CmsBadge, CmsDialog, CmsDialogColumns, CmsFacts, CmsLinkRow, CmsPanel } from '../../../components/cms';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { toast } from '../../../lib/toast';
import type { AppIdentity } from '../../auth/identityStore';
import { getCmsNavigation, isCmsAdministrator } from '../../cms/navigation';
import { useRecordDialogs } from '../../cms/recordDialogs';
import { useCommissionLedgerDealQuery } from '../../commission-ledger/api';
import { customerSourceLabel } from '../../contacts/customerSource';
import { useAddDealNoteMutation, useAssignDealMutation, useDealAssigneesQuery, useDealQuery, useDealRoomUnitHistoryQuery } from '../api';
import { formatDealMoney, getDealStage } from '../dealPresentation';
import { DealCancelDialog } from './DealCancelDialog';
import { DealRoomUnitDialog } from './DealRoomUnitDialog';
import { DealSteps } from './DealSteps';

const RECENT_ACTIVITY = 4;

function when(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

export function DealDetailsDialog({ dealId, currentUser, onClose }: {
  dealId: string;
  currentUser: AppIdentity;
  onClose: () => void;
}) {
  const records = useRecordDialogs();
  const query = useDealQuery(dealId);
  const deal = query.data;
  const canViewCommission = isCmsAdministrator(currentUser);
  const commissionQuery = useCommissionLedgerDealQuery(dealId, canViewCommission && Boolean(deal));
  const roomHistoryQuery = useDealRoomUnitHistoryQuery(dealId, Boolean(deal));
  const [roomUnitOpen, setRoomUnitOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const active = deal?.lifecycleStatus !== 'cancelled';
  const canManageLifecycle = Boolean(currentUser?.dealCanManageLifecycle) && active;
  const canOpenCustomer = getCmsNavigation(currentUser).some((item) => item.code === 'customers');
  const stage = deal ? getDealStage(deal) : null;
  const refresh = () => query.refetch();

  return <CmsDialog
    title={deal ? `${deal.customerName} thuê căn ${deal.roomUnitCode}` : 'Giao dịch thuê'}
    badge={stage && <CmsBadge label={stage.label} color={stage.tone === 'neutral' ? 'default' : stage.tone} />}
    subtitle={stage && active ? stage.nextAction : undefined}
    onClose={onClose}
    footerStart={canManageLifecycle && <Button variant="outlined" color="error" onClick={() => setCancelOpen(true)}>Hủy giao dịch</Button>}
    footer={<Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>}
  >
    {query.isError ? <ErrorState title="Không tải được giao dịch" description="Vui lòng thử lại."
      action={<Button variant="outlined" color="secondary" onClick={() => void refresh()}>Thử lại</Button>} />
      : !deal ? <LoadingState label="Đang tải giao dịch…" minHeight={320} />
      : <CmsDialogColumns
        main={<>
          {!active && <CmsPanel title="Giao dịch đã hủy">
            <CmsFacts items={[{ label: 'Thời gian', value: when(deal.cancelledAt) }, { label: 'Lý do', value: deal.cancellationReason || 'Không ghi lý do' }]} />
          </CmsPanel>}
          <CmsPanel title="Tiến độ">
            <DealSteps deal={deal} onUpdated={refresh}
              canManageContract={Boolean(currentUser?.dealCanManageContractDeposit) && active}
              canManageSchedule={Boolean(currentUser?.dealCanManageRentalSchedule) && active} />
          </CmsPanel>
          <DealNotes key={deal.notes} deal={deal} editable={canManageLifecycle} onSaved={refresh} />
          <DealActivity deal={deal} />
        </>}
        side={<>
          <CmsPanel title="Khách hàng" flush>
            <CmsLinkRow icon={UserRound} title={deal.customerName} caption={deal.customerPhone || 'Chưa có số điện thoại'} divider
              onClick={canOpenCustomer ? () => records.open({ type: 'customer', id: deal.customerId }) : undefined} />
            {deal.bookingId && <CmsLinkRow icon={CalendarDays} title="Lịch đã xem phòng" caption={deal.bookingStatus || undefined} divider
              onClick={() => records.open({ type: 'booking', id: deal.bookingId! })} />}
          </CmsPanel>
          <CmsPanel title="Căn thuê" action={canManageLifecycle && <Button size="small" color="secondary" onClick={() => setRoomUnitOpen(true)}>Đổi căn</Button>}>
            <CmsFacts items={[
              { label: 'Căn', value: `${deal.buildingCode} · ${deal.roomUnitCode}` },
              { label: 'Tòa nhà', value: deal.buildingName !== deal.buildingCode && deal.buildingName },
              { label: 'Kiểu phòng', value: deal.roomTypeName },
              ...(roomHistoryQuery.data || []).map((item, index) => ({ label: index ? `Đổi căn ${index + 1}` : 'Đổi căn', value: `${item.fromRoomUnitCode} → ${item.toRoomUnitCode}, ${when(item.changedAt)}` })),
            ]} />
          </CmsPanel>
          <CmsPanel title="Phụ trách và nguồn khách">
            <Stack spacing={2}>
              <DealAssignee deal={deal} editable={currentUser?.dealScope === 'all' && canManageLifecycle} onSaved={refresh} />
              <CmsFacts items={[
                { label: 'Nguồn', value: customerSourceLabel(deal.sourceType, deal.sourceChannel) || 'Chưa ghi nhận' },
                { label: 'CTV', value: deal.collaboratorName },
              ]} />
            </Stack>
          </CmsPanel>
          {canViewCommission && <CmsPanel title="Hoa hồng" action={<Button size="small" color="secondary" component="a" target="_blank" rel="noopener"
            href={`/cms/commission-history?search=${encodeURIComponent(deal.id)}`} endIcon={<ExternalLink size={14} />}>Mở trang hoa hồng</Button>}>
            <Typography variant="body2" color="text.secondary">
              {commissionQuery.isPending ? 'Đang kiểm tra…'
                : commissionQuery.isError ? 'Chưa tải được thông tin hoa hồng.'
                : !commissionQuery.data ? (deal.contractDepositComplete ? 'Chưa có khoản hoa hồng cho giao dịch này.' : 'Ghi nhận khi khách đã ký và đủ cọc.')
                : commissionQuery.data.status === 'blocked_no_collaborator' ? 'Giao dịch không có CTV giới thiệu.'
                : commissionQuery.data.reviewRequired ? 'Có khoản hoa hồng cần kiểm tra lại.'
                : commissionQuery.data.commissionAmount ? `Đã ghi nhận ${formatDealMoney(commissionQuery.data.commissionAmount)}.`
                : 'Đã ghi nhận, chưa tính số tiền.'}
            </Typography>
          </CmsPanel>}
          <Typography variant="caption" color="text.secondary" sx={{ px: 0.5, overflowWrap: 'anywhere' }}>Mã giao dịch: {deal.id}</Typography>
        </>}
      />}

    {deal && roomUnitOpen && <DealRoomUnitDialog deal={deal} onClose={() => setRoomUnitOpen(false)} onUpdated={() => void refresh()} />}
    {deal && cancelOpen && <DealCancelDialog deal={deal} onClose={() => setCancelOpen(false)} onUpdated={() => void refresh()} />}
  </CmsDialog>;
}

function DealAssignee({ deal, editable, onSaved }: { deal: DealSummary; editable: boolean; onSaved: () => Promise<unknown> }) {
  const assignees = useDealAssigneesQuery(editable);
  const mutation = useAssignDealMutation();
  if (!editable) return <CmsFacts items={[{ label: 'Phụ trách', value: deal.assignedUserName || 'Chưa phân công' }]} />;
  return <SearchSelect label="Người phụ trách" people placeholder="Gõ tên để tìm, để trống nếu chưa phân công"
    options={peopleOptions(assignees.data)} loading={assignees.isFetching} disabled={mutation.isPending}
    value={deal.assignedUserId || ''} currentLabel={deal.assignedUserName}
    onChange={(id) => mutation.mutate({ id: deal.id, assignment: { assignedUserId: id || null } }, {
      onSuccess: () => { toast.success(id ? 'Đã đổi người phụ trách.' : 'Đã bỏ phân công.'); void onSaved(); },
      onError: (error) => toast.error(error instanceof Error ? error.message : 'Không đổi được người phụ trách.'),
    })} />;
}

function DealNotes({ deal, editable, onSaved }: { deal: DealSummary; editable: boolean; onSaved: () => Promise<unknown> }) {
  const [note, setNote] = useState(deal.notes);
  const mutation = useAddDealNoteMutation();
  const changed = Boolean(note.trim()) && note.trim() !== deal.notes.trim();
  if (!editable && !deal.notes) return null;
  return <CmsPanel title="Ghi chú nội bộ">
    {!editable ? <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{deal.notes}</Typography> : <Stack spacing={1.5}>
      <TextField multiline minRows={2} value={note} disabled={mutation.isPending} placeholder="Ghi lại điều cần nhớ về khách hoặc hợp đồng"
        onChange={(event) => setNote(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Ghi chú nội bộ' } }} />
      {changed && <Stack direction="row" sx={{ justifyContent: 'flex-end', gap: 1 }}>
        <Button color="secondary" disabled={mutation.isPending} onClick={() => setNote(deal.notes)}>Bỏ thay đổi</Button>
        <Button variant="contained" disabled={mutation.isPending} onClick={() => mutation.mutate({ id: deal.id, note: { note: note.trim() } }, {
          onSuccess: () => { toast.success('Đã lưu ghi chú.'); void onSaved(); },
          onError: (error) => toast.error(error instanceof Error ? error.message : 'Không lưu được ghi chú.'),
        })}>{mutation.isPending ? 'Đang lưu…' : 'Lưu ghi chú'}</Button>
      </Stack>}
    </Stack>}
  </CmsPanel>;
}

function DealActivity({ deal }: { deal: DealSummary }) {
  const [all, setAll] = useState(false);
  const items = [...deal.activity].reverse();
  if (!items.length) return null;
  return <CmsPanel title="Lịch sử" action={items.length > RECENT_ACTIVITY && <Button size="small" color="secondary" onClick={() => setAll(!all)}>
    {all ? 'Thu gọn' : `Xem tất cả (${items.length})`}
  </Button>}>
    <Stack spacing={1.75}>
      {items.slice(0, all ? undefined : RECENT_ACTIVITY).map((item) => <Box key={item.id} sx={{ display: 'flex', gap: 1.5 }}>
        <Box sx={{ mt: 0.75, width: 8, height: 8, borderRadius: '50%', bgcolor: 'divider', flexShrink: 0 }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.title}</Typography>
          {item.detail && <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{item.detail}</Typography>}
          <Typography variant="caption" color="text.secondary">{[item.actorName, when(item.createdAt)].filter(Boolean).join(' · ')}</Typography>
        </Box>
      </Box>)}
    </Stack>
  </CmsPanel>;
}
