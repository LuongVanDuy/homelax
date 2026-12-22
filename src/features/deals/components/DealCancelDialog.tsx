import { useState } from 'react';
import { Alert, Button, Stack, TextField } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import type { DealSummary } from '@tinyhouse/contracts';
import { toast } from '../../../lib/toast';
import { useCancelDealMutation } from '../api';

export function DealCancelDialog({
  deal,
  onClose,
  onUpdated,
}: {
  deal: DealSummary;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [reason, setReason] = useState('');
  const mutation = useCancelDealMutation();

  const submit = async () => {
    try {
      await mutation.mutateAsync({
        id: deal.id,
        cancel: { reason: reason.trim() || null },
      });
      toast.success('Đã hủy giao dịch và giữ nguyên lịch sử.');
      onUpdated();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể hủy giao dịch.');
    }
  };

  return <CmsDialog plain title="Hủy giao dịch" subtitle={`${deal.customerName}, căn ${deal.buildingCode} · ${deal.roomUnitCode}`} maxWidth="sm" busy={mutation.isPending} onClose={onClose}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={mutation.isPending}>Quay lại</Button>
      <Button color="error" variant="contained" onClick={() => void submit()} disabled={mutation.isPending}>
        {mutation.isPending ? 'Đang hủy…' : 'Hủy giao dịch'}
      </Button>
      </>}>
      <Stack spacing={2}>
        <Alert severity="warning">Giao dịch chuyển sang Đã hủy và vẫn giữ lịch sử. Căn trở về trạng thái trống, trừ khi đang bảo trì hoặc đã lưu trữ.</Alert>
        <TextField
          label="Lý do hủy (không bắt buộc)"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          multiline
          minRows={3}
          slotProps={{ htmlInput: { maxLength: 1000 } }}
          disabled={mutation.isPending}
        />
      </Stack>
    </CmsDialog>;
}