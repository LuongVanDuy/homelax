import { useState } from 'react';
import { Button } from '@mui/material';
import type { BookingSummary } from '@tinyhouse/contracts';
import { CmsDialog } from '../../../components/cms';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { toast } from '../../../lib/toast';
import { useAssignBookingMutation, useBookingAssigneesQuery } from '../api';

export function BookingAssignmentDialog({ booking, canReassign, onClose, onSaved }: {
  booking: BookingSummary;
  canReassign: boolean;
  onClose: () => void;
  onSaved: (booking: BookingSummary) => void;
}) {
  const [userId, setUserId] = useState(booking.assignedUserId || '');
  const assignees = useBookingAssigneesQuery('');
  const mutation = useAssignBookingMutation();
  const busy = mutation.isPending;

  const save = async () => {
    try {
      const saved = await mutation.mutateAsync({ id: booking.id, assignment: { assignedUserId: userId || null } });
      toast.success(userId ? 'Đã phân công người dẫn khách.' : 'Đã bỏ phân công.');
      onSaved(saved);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không phân công được.');
    }
  };

  return <CmsDialog title="Phân công người dẫn khách" maxWidth="sm" busy={busy} onClose={onClose}
    subtitle={[booking.customerName, booking.buildingCode, booking.roomNumber].filter(Boolean).join(' · ')}
    footer={<>
      <Button variant="outlined" color="secondary" onClick={onClose} disabled={busy}>Hủy</Button>
      <Button variant="contained" onClick={() => void save()} disabled={busy || userId === (booking.assignedUserId || '')}>{busy ? 'Đang lưu…' : 'Lưu'}</Button>
    </>}>
    <SearchSelect label="Người dẫn khách" people placeholder="Gõ tên để tìm" options={peopleOptions(assignees.data)} loading={assignees.isFetching}
      value={userId} currentLabel={booking.assignedUserName} onChange={setUserId} disabled={busy}
      disableClearable={Boolean(booking.assignedUserId && !canReassign)} />
  </CmsDialog>;
}
