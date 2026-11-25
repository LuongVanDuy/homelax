import { useState } from 'react';
import { commissionFromReceivedRent, commissionReceivedRentRequestSchema, type CommissionHistoryItem } from '@tinyhouse/contracts';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { toast } from '../../../lib/toast';
import { useCommissionAllocationStatusQuery } from '../../commission-config/api';
import { useCalculateCommissionMutation } from '../api';

function money(value: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

type CalculationProps = { item: CommissionHistoryItem; onClose: () => void; onCalculated: () => void };

export function CommissionCalculationDialog(props: CalculationProps) {
  return props.item.rentCommission
    ? <ReceivedRentDialog {...props} policy={props.item.rentCommission} />
    : <AllocationDialog {...props} />;
}

function ReceivedRentDialog({ item, policy, onClose, onCalculated }: CalculationProps & {
  policy: NonNullable<CommissionHistoryItem['rentCommission']>;
}) {
  const [rent, setRent] = useState(() => item.rentReceivedVnd == null ? '' : String(item.rentReceivedVnd));
  const [override, setOverride] = useState(() => item.rentReceivedVnd != null && item.ctvPercentageSnapshot !== policy.defaultPercent
    ? String(item.ctvPercentageSnapshot ?? '') : '');
  const mutation = useCalculateCommissionMutation();
  const value = commissionReceivedRentRequestSchema.safeParse({
    rentReceivedVnd: Number(rent), overridePercent: override === '' ? undefined : Number(override),
    expectedDefaultPercent: policy.defaultPercent ?? undefined,
  });
  const percent = override === '' ? policy.defaultPercent : Number(override);
  const submit = async () => {
    if (!value.success || policy.defaultPercent === null) return;
    try {
      await mutation.mutateAsync({ ledgerId: item.id, value: value.data });
      toast.success('Đã lưu tiền thuê thực thu và hoa hồng.');
      onCalculated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không lưu được hoa hồng.');
    }
  };
  return <Dialog open fullWidth maxWidth="xs" onClose={mutation.isPending ? undefined : onClose}>
    <DialogTitle>Hoa hồng theo tiền thuê thực thu</DialogTitle>
    <DialogContent dividers><Stack spacing={2}>
      <Typography variant="body2">Hợp đồng {policy.months} tháng{policy.defaultPercent === null ? '' : ` · Mặc định ${policy.defaultPercent.toLocaleString('vi-VN')}%`}</Typography>
      {policy.defaultPercent === null ? <Alert severity="info">Kỳ hợp đồng này chưa có tỷ lệ hoa hồng.</Alert> : <>
        <TextField autoFocus size="small" label="Tiền thuê đã thực thu (đ)" type="number" value={rent} onChange={event => setRent(event.target.value)}
          helperText="Nhập tiền thuê đã nhận và được giữ lại, tách riêng tiền cọc." slotProps={{ htmlInput: { min: 1, step: 1 } }} sx={{ '& .MuiInputBase-root': { minHeight: 44 } }} />
        <TextField size="small" label="Tỷ lệ riêng của giao dịch (%)" type="number" value={override} onChange={event => setOverride(event.target.value)}
          helperText="Để trống để dùng tỷ lệ mặc định." slotProps={{ htmlInput: { min: 0, max: 100, step: 'any' } }} sx={{ '& .MuiInputBase-root': { minHeight: 44 } }} />
        {value.success && percent !== null && <Typography variant="body2" sx={{ fontWeight: 700 }}>Hoa hồng dự kiến {money(commissionFromReceivedRent(value.data.rentReceivedVnd, percent))}</Typography>}
      </>}
    </Stack></DialogContent>
    <DialogActions>
      <Button onClick={onClose} disabled={mutation.isPending}>Hủy</Button>
      <Button variant="contained" onClick={() => void submit()} disabled={mutation.isPending || !value.success || policy.defaultPercent === null}>Lưu hoa hồng</Button>
    </DialogActions>
  </Dialog>;
}

function AllocationDialog({
  item,
  onClose,
  onCalculated,
}: CalculationProps) {
  const [grossCommissionX, setGrossCommissionX] = useState(
    item.grossCommissionX === null ? '' : String(item.grossCommissionX),
  );
  const [ctvBonus, setCtvBonus] = useState(
    item.ctvBonusAmount === null ? '0' : String(item.ctvBonusAmount),
  );
  const statusQuery = useCommissionAllocationStatusQuery();
  const mutation = useCalculateCommissionMutation();

  const gross = Number(grossCommissionX);
  const bonus = Number(ctvBonus || 0);
  const estimatedTax = Number.isFinite(gross) ? gross * 0.1 : 0;
  const estimatedPool = Number.isFinite(gross) ? gross * 0.9 : 0;
  const ctvRate = item.ctvPercentageSnapshot ?? null;

  const submit = async () => {
    if (!grossCommissionX.trim() || !Number.isFinite(gross) || gross < 0) {
      toast.error('Vui lòng nhập số tiền X hợp lệ.');
      return;
    }
    if (!Number.isFinite(bonus) || bonus < 0) {
      toast.error('Tiền thưởng CTV phải là số không âm.');
      return;
    }
    if (!statusQuery.data?.readyForCalculation) {
      toast.error('Cơ cấu phân bổ chưa đủ 100% hoặc chưa có đúng một vị trí CTV.');
      return;
    }
    try {
      await mutation.mutateAsync({
        ledgerId: item.id,
        value: { grossCommissionX: gross, ctvBonus: bonus },
      });
      toast.success('Đã tính hoa hồng.');
      onCalculated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể tính hoa hồng.');
    }
  };

  return <Dialog open fullWidth maxWidth="sm" onClose={mutation.isPending ? undefined : onClose}>
    <DialogTitle>Tính hoa hồng</DialogTitle>
    <DialogContent dividers>
      <Stack spacing={2}>
        <Alert severity={statusQuery.data?.readyForCalculation ? 'success' : 'warning'}>
          Cơ cấu hiện tại: {statusQuery.data?.activePercentageTotal ?? 0}% ·
          CTV: {statusQuery.data?.ctvTargetName || 'chưa chọn'}.
        </Alert>

        <TextField
          label="Tổng hoa hồng (X)"
          type="number"
          value={grossCommissionX}
          onChange={(event) => setGrossCommissionX(event.target.value)}
          slotProps={{ htmlInput: { min: 0, step: 1000 } }}
          helperText="Khoản hoa hồng gốc do quản trị viên nhập, không lấy từ giá thuê tháng."
          autoFocus
        />
        <TextField
          label="Thưởng CTV (nếu có)"
          type="number"
          value={ctvBonus}
          onChange={(event) => setCtvBonus(event.target.value)}
          slotProps={{ htmlInput: { min: 0, step: 1000 } }}
          helperText="Cộng nguyên sau hoa hồng cơ bản, không khấu trừ 10%."
        />

        <Box sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: 2 }}>
          <Typography variant="body2"><strong>Tổng hoa hồng (X):</strong> {money(Number.isFinite(gross) ? gross : 0)}</Typography>
          <Typography variant="body2"><strong>Khấu trừ 10%:</strong> {money(estimatedTax)}</Typography>
          <Typography variant="body2"><strong>Quỹ phân bổ còn lại:</strong> {money(estimatedPool)}</Typography>
          {ctvRate !== null && <Typography variant="body2">
            <strong>Tỷ lệ CTV lần tính trước:</strong> {ctvRate}%
          </Typography>}
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            Hệ thống sẽ ghi lại cơ cấu phân bổ của lần tính này để các thay đổi sau không ảnh hưởng khoản đã tính.
          </Typography>
        </Box>
      </Stack>
    </DialogContent>
    <DialogActions sx={{ p: 2 }}>
      <Button onClick={onClose} disabled={mutation.isPending}>Hủy</Button>
      <Button variant="contained" onClick={() => void submit()} disabled={mutation.isPending || !statusQuery.data?.readyForCalculation}>
        {mutation.isPending ? 'Đang tính…' : 'Tính hoa hồng'}
      </Button>
    </DialogActions>
  </Dialog>;
}
