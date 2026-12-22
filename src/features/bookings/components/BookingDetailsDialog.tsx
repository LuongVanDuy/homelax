import { useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { ReceiptText, UserRound } from 'lucide-react';
import { bookingAllowedTransitions, bookingCanRescheduleStatus, type BookingSummary, type BookingTransition } from '@tinyhouse/contracts';
import { CmsBadge, CmsDialog, CmsDialogColumns, CmsFacts, CmsLinkRow, CmsPanel } from '../../../components/cms';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { toast } from '../../../lib/toast';
import type { AppIdentity } from '../../auth/identityStore';
import { getCmsNavigation } from '../../cms/navigation';
import { useRecordDialogs } from '../../cms/recordDialogs';
import { customerSourceLabel } from '../../contacts/customerSource';
import { useAssignBookingMutation, useBookingAssigneesQuery, useBookingQuery, useTransitionBookingMutation } from '../api';
import { BookingRescheduleDialog } from './BookingRescheduleDialog';

const TRANSITION_LABELS: Partial<Record<BookingTransition, string>> = { confirm: 'Xác nhận lịch', markViewed: 'Khách đã xem phòng', cancel: 'Hủy lịch' };

function statusTone(status: string) {
  if (status === 'Đã xác nhận') return 'success' as const;
  if (['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(status)) return 'info' as const;
  if (['Đã huỷ', 'Đã hủy'].includes(status)) return 'error' as const;
  return 'warning' as const;
}

function appointment(booking: BookingSummary) {
  const [year, month, day] = (booking.appointmentDate || '').split('-').map(Number);
  if (!year) return { day: 'Chưa chọn ngày', time: booking.appointmentTime || '' };
  return {
    day: new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(year, month - 1, day)),
    time: booking.appointmentTime || '',
  };
}

function nextStep(booking: BookingSummary, overdue: boolean) {
  if (booking.dealId) return 'Đã chuyển sang giao dịch thuê.';
  if (overdue) return booking.status === 'Đã xác nhận' ? 'Đã qua giờ hẹn. Ghi nhận khách đã xem, đổi giờ hoặc hủy lịch.' : 'Đã qua giờ hẹn mà chưa xác nhận. Liên hệ khách để đổi giờ hoặc hủy lịch.';
  if (booking.status === 'Chờ xác nhận') return 'Gọi khách để xác nhận giờ hẹn.';
  if (booking.status === 'Đã xác nhận') return booking.assignedUserId ? 'Chờ đến giờ dẫn khách xem phòng.' : 'Cần chọn người dẫn khách.';
  if (['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(booking.status)) return 'Khách muốn thuê thì tạo giao dịch.';
  return 'Lịch đã kết thúc.';
}

export function BookingDetailsDialog({ bookingId, currentUser, onClose }: {
  bookingId: string;
  currentUser: AppIdentity;
  onClose: () => void;
}) {
  const records = useRecordDialogs();
  const query = useBookingQuery(bookingId);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [confirming, setConfirming] = useState<BookingTransition | null>(null);
  const mutation = useTransitionBookingMutation();
  const booking = query.data;
  const [openedAt] = useState(() => Date.now());
  const canOpenCustomer = getCmsNavigation(currentUser).some((item) => item.code === 'customers');

  const open = Boolean(booking && ['Chờ xác nhận', 'Đã xác nhận'].includes(booking.status));
  const overdue = Boolean(open && booking?.appointmentAt && Date.parse(booking.appointmentAt) < openedAt);
  const allowed = booking ? bookingAllowedTransitions(booking.status) : [];
  const forward = currentUser?.bookingCanTransition
    ? allowed.find((item) => (item === 'confirm' && !overdue && currentUser.bookingScope === 'all') || item === 'markViewed') : undefined;
  const canCancel = Boolean(currentUser?.bookingCanCancel && allowed.includes('cancel'));
  const canReschedule = Boolean(currentUser?.bookingCanReschedule && booking && bookingCanRescheduleStatus(booking.status));
  const canAssign = Boolean(open && (booking?.assignedUserId ? currentUser?.bookingCanReassign : currentUser?.bookingCanAssign));
  const canCreateDeal = Boolean(booking && currentUser?.dealCanCreate && booking.customerId && !booking.dealId
    && ['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(booking.status));

  const run = async () => {
    if (!booking || !confirming) return;
    try {
      await mutation.mutateAsync({ id: booking.id, command: { transition: confirming } });
      toast.success(confirming === 'cancel' ? 'Đã hủy lịch xem.' : confirming === 'confirm' ? 'Đã xác nhận lịch xem.' : 'Đã ghi nhận khách xem phòng.');
      setConfirming(null);
      await query.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không cập nhật được lịch xem.');
    }
  };
  const time = booking ? appointment(booking) : null;

  return <CmsDialog
    title={booking ? `Lịch xem của ${booking.customerName || 'khách'}` : 'Lịch xem phòng'}
    badge={booking && <><CmsBadge label={booking.status} color={statusTone(booking.status)} />{overdue && <CmsBadge label="Quá giờ hẹn" color="error" />}</>}
    subtitle={booking ? nextStep(booking, overdue) : undefined}
    onClose={onClose}
    footerStart={canCancel && <Button variant="outlined" color="error" onClick={() => setConfirming('cancel')}>Hủy lịch</Button>}
    footer={<>
      <Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>
      {canReschedule && <Button variant="outlined" color="secondary" onClick={() => setRescheduleOpen(true)}>Đổi giờ hẹn</Button>}
      {forward && <Button variant="contained" disabled={mutation.isPending} onClick={() => setConfirming(forward)}>{TRANSITION_LABELS[forward]}</Button>}
      {canCreateDeal && booking && <Button variant="contained" onClick={() => records.open({ type: 'createDeal', bookingId: booking.id })}>Tạo giao dịch thuê</Button>}
    </>}
  >
    {query.isError ? <ErrorState title="Không tải được lịch xem" description="Vui lòng thử lại."
      action={<Button variant="outlined" color="secondary" onClick={() => void query.refetch()}>Thử lại</Button>} />
      : !booking || !time ? <LoadingState label="Đang tải lịch xem…" minHeight={280} />
      : <CmsDialogColumns
        main={<>
          <CmsPanel>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 2.5 }}>
              <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{time.time}</Typography>
              <Box sx={{ minWidth: 0, borderLeft: 1, borderColor: 'divider', pl: 2.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, '&::first-letter': { textTransform: 'uppercase' } }}>{time.day}</Typography>
                <Typography variant="body2" color="text.secondary">Căn {[booking.buildingCode, booking.roomNumber].filter(Boolean).join(' · ') || 'chưa chọn'}</Typography>
              </Box>
            </Stack>
          </CmsPanel>
          <CmsPanel title="Phòng khách muốn xem">
            <CmsFacts items={[
              { label: 'Tòa nhà', value: booking.buildingName || booking.buildingCode },
              { label: 'Kiểu phòng', value: booking.roomTypeName },
              { label: 'Căn', value: booking.roomNumber || 'Chưa chọn căn' },
            ]} />
          </CmsPanel>
          {booking.notes && <CmsPanel title="Ghi chú"><Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{booking.notes}</Typography></CmsPanel>}
        </>}
        side={<>
          <CmsPanel title="Khách hàng" flush>
            <CmsLinkRow icon={UserRound} title={booking.customerName || 'Khách'} caption={booking.phone || booking.email || undefined} divider
              onClick={canOpenCustomer && booking.customerId ? () => records.open({ type: 'customer', id: booking.customerId! }) : undefined} />
            {booking.dealId && currentUser?.dealScope !== 'none' && <CmsLinkRow icon={ReceiptText} title="Giao dịch thuê" caption="Hợp đồng, tiền cọc và ngày ở" divider
              onClick={() => records.open({ type: 'deal', id: booking.dealId! })} />}
          </CmsPanel>
          <CmsPanel title="Phụ trách và nguồn khách">
            <Stack spacing={2}>
              <BookingGuide booking={booking} editable={canAssign} canClear={Boolean(currentUser?.bookingCanReassign)} onSaved={() => query.refetch()} />
              <CmsFacts items={[
                { label: 'Nguồn', value: customerSourceLabel(booking.sourceType, booking.sourceChannel) || 'Chưa ghi nhận' },
                { label: 'CTV', value: booking.collaboratorName || (booking.collaboratorId ? 'Có CTV giới thiệu' : '') },
              ]} />
            </Stack>
          </CmsPanel>
          {!booking.customerId && <Alert severity="info">Lịch này chưa có hồ sơ khách nên chưa tạo được giao dịch.</Alert>}
          <Typography variant="caption" color="text.secondary" sx={{ px: 0.5, overflowWrap: 'anywhere' }}>Mã lịch: {booking.id}</Typography>
        </>}
      />}

    {rescheduleOpen && booking && <BookingRescheduleDialog booking={booking} onClose={() => setRescheduleOpen(false)} onSaved={() => void query.refetch()} />}
    <ConfirmDialog open={Boolean(confirming)} loading={mutation.isPending} danger={confirming === 'cancel'}
      title={confirming === 'cancel' ? 'Hủy lịch xem?' : confirming === 'confirm' ? 'Xác nhận lịch xem?' : 'Khách đã xem phòng?'}
      description={confirming === 'cancel' ? 'Lịch sẽ kết thúc nhưng vẫn được giữ trong lịch sử của khách.' : 'Trạng thái không quay lại được sau khi lưu.'}
      confirmLabel={confirming ? TRANSITION_LABELS[confirming] : undefined} cancelLabel="Quay lại"
      onClose={() => setConfirming(null)} onConfirm={run} />
  </CmsDialog>;
}

function BookingGuide({ booking, editable, canClear, onSaved }: {
  booking: BookingSummary; editable: boolean; canClear: boolean; onSaved: () => Promise<unknown>;
}) {
  const assignees = useBookingAssigneesQuery('', editable);
  const mutation = useAssignBookingMutation();
  if (!editable) return <CmsFacts items={[{ label: 'Người dẫn', value: booking.assignedUserName || 'Chưa phân công' }]} />;
  return <SearchSelect label="Người dẫn khách" people placeholder="Gõ tên để tìm, để trống nếu chưa phân công"
    options={peopleOptions(assignees.data)} loading={assignees.isFetching} disabled={mutation.isPending}
    value={booking.assignedUserId || ''} currentLabel={booking.assignedUserName} disableClearable={!canClear}
    onChange={(id) => mutation.mutate({ id: booking.id, assignment: { assignedUserId: id || null } }, {
      onSuccess: () => { toast.success(id ? 'Đã đổi người dẫn khách.' : 'Đã bỏ phân công.'); void onSaved(); },
      onError: (error) => toast.error(error instanceof Error ? error.message : 'Không đổi được người dẫn khách.'),
    })} />;
}
