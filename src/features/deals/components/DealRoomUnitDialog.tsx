import { useState } from 'react';
import { Alert, Button, Stack } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import type { DealSummary, StaffUnitOption } from '@tinyhouse/contracts';
import { toast } from '../../../lib/toast';
import { StaffUnitPicker } from '../../bookings/components/StaffUnitPicker';
import { useChangeDealRoomUnitMutation } from '../api';

export function DealRoomUnitDialog({
  deal,
  onClose,
  onUpdated,
}: {
  deal: DealSummary;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const mutation = useChangeDealRoomUnitMutation();
  const [unit, setUnit] = useState<StaffUnitOption | null>(null);
  const roomUnitId = unit?.id || '';

  const submit = async () => {
    if (!roomUnitId) {
      toast.error('Vui lòng chọn căn mới.');
      return;
    }
    try {
      await mutation.mutateAsync({ id: deal.id, change: { roomUnitId } });
      toast.success('Đã đổi căn và lưu lịch sử giao dịch.');
      onUpdated();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể đổi căn.');
    }
  };

  return <CmsDialog plain title="Đổi căn" subtitle={`Căn hiện tại: ${deal.buildingCode} · ${deal.roomUnitCode}`} maxWidth="sm" busy={mutation.isPending} onClose={onClose}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={mutation.isPending}>Hủy</Button>
      <Button variant="contained" onClick={() => void submit()} disabled={mutation.isPending || !roomUnitId}>
        {mutation.isPending ? 'Đang đổi…' : 'Đổi căn'}
      </Button>
      </>}>
      <Stack spacing={2}>
        <Alert severity="info">Căn cũ trở về trạng thái trống. Căn mới phải đang trống và chuyển sang đang thuê nếu khách đã ký và đủ cọc.</Alert>
        <StaffUnitPicker label="Căn mới" value={unit} onChange={setUnit} availableOnly excludeId={deal.roomUnitId} disabled={mutation.isPending} />
      </Stack>
    </CmsDialog>;
}