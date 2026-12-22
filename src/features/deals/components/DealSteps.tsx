import { useState } from 'react';
import { Alert, Box, Button, Step, StepButton, Stepper, Stack, TextField, Typography } from '@mui/material';
import type { DealSummary } from '@tinyhouse/contracts';
import { CmsFacts } from '../../../components/cms';
import { DatePickerField } from '../../../components/ui/forms/DatePickerField';
import { toast } from '../../../lib/toast';
import { useUpdateDealCommercialTermsMutation, useUpdateDealContractDepositMutation, useUpdateDealRentalScheduleMutation } from '../api';
import { formatDealDate, formatDealMoney, rentalEndForMonths, rentalTermWarning } from '../dealPresentation';

const STEPS = ['Giá và thời hạn', 'Ký hợp đồng', 'Đặt cọc', 'Ngày ở'] as const;

function completed(deal: DealSummary) {
  return [deal.finalPrice > 0 && deal.contractMonths !== null, deal.contractSigned, deal.depositFullyPaid, Boolean(deal.rentalStartDate)];
}

function amount(value: string) {
  const parsed = Number(value);
  return value.trim() && Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function moneyHint(value: string) {
  const parsed = amount(value);
  return parsed === null ? ' ' : formatDealMoney(parsed);
}

function Fact({ label, value }: { label: string; value: string }) {
  return <Box><Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography variant="body2" sx={{ fontWeight: 700 }}>{value}</Typography></Box>;
}

/** The whole path from agreed price to move-in date on one screen, opened at the first unfinished step. */
export function DealSteps({ deal, canManageContract, canManageSchedule, onUpdated }: {
  deal: DealSummary; canManageContract: boolean; canManageSchedule: boolean; onUpdated: () => Promise<unknown>;
}) {
  const done = completed(deal);
  // An unfinished term matters before signing; afterwards the deposit and dates come first.
  const order = deal.contractSigned ? [2, 3, 0] : [0, 1, 2, 3];
  const next = order.find((index) => !done[index]);
  const [chosen, setChosen] = useState<number | null>(null);
  const step = chosen ?? next ?? -1;
  const editable = step === 3 ? canManageSchedule : canManageContract;
  const finish = async (message: string) => {
    toast.success(message);
    await onUpdated();
    setChosen(null);
  };
  const formKey = `${step}:${deal.updatedAt}`;

  return <Box sx={{ pt: 1 }}>
    <Stepper nonLinear activeStep={step === -1 ? STEPS.length : step} alternativeLabel sx={{ mb: 2.5 }}>
      {STEPS.map((label, index) => <Step key={label} completed={done[index]}>
        <StepButton onClick={() => setChosen(index)}>{label}</StepButton>
      </Step>)}
    </Stepper>
    {step === -1 ? <CmsFacts items={[
      { label: 'Giá thuê', value: `${formatDealMoney(deal.finalPrice)} / tháng` },
      { label: 'Thời hạn', value: `${deal.contractMonths} tháng` },
      { label: 'Tiền cọc', value: `${formatDealMoney(deal.depositPaidAmount)}, đã đủ` },
      { label: 'Ngày ở', value: [deal.rentalStartDate, deal.rentalEndDate].filter(Boolean).map((date) => formatDealDate(date!)).join(' đến ') },
      { label: 'Lưu ý', value: rentalTermWarning(deal.contractMonths, deal.rentalStartDate, deal.rentalEndDate) },
    ]} />
      : !editable ? <StepFacts deal={deal} step={step} />
      : step === 0 ? <TermsStep key={formKey} deal={deal} onSaved={finish} />
      : step === 1 ? <SignStep key={formKey} deal={deal} onSaved={finish} />
      : step === 2 ? <DepositStep key={formKey} deal={deal} onSaved={finish} />
      : <ScheduleStep key={formKey} deal={deal} onSaved={finish} />}
  </Box>;
}

function StepFacts({ deal, step }: { deal: DealSummary; step: number }) {
  return <Stack direction="row" sx={{ gap: 4, flexWrap: 'wrap' }}>
    {step === 0 && <><Fact label="Giá thuê / tháng" value={formatDealMoney(deal.finalPrice)} /><Fact label="Thời hạn" value={deal.contractMonths ? `${deal.contractMonths} tháng` : 'Chưa chốt'} /></>}
    {step === 1 && <Fact label="Hợp đồng" value={deal.contractSigned ? 'Đã ký' : 'Chưa ký'} />}
    {step === 2 && <><Fact label="Cọc cần đóng" value={deal.depositRequiredAmount === null ? 'Chưa chốt' : formatDealMoney(deal.depositRequiredAmount)} /><Fact label="Đã nhận" value={formatDealMoney(deal.depositPaidAmount)} /></>}
    {step === 3 && <><Fact label="Bắt đầu ở" value={deal.rentalStartDate ? formatDealDate(deal.rentalStartDate) : 'Chưa chốt'} /><Fact label="Kết thúc" value={deal.rentalEndDate ? formatDealDate(deal.rentalEndDate) : 'Chưa chốt'} /></>}
  </Stack>;
}

type StepProps = { deal: DealSummary; onSaved: (message: string) => Promise<void> };
const fieldGrid = { display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } } as const;

function failed(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

function TermsStep({ deal, onSaved }: StepProps) {
  const [price, setPrice] = useState(String(deal.finalPrice));
  const [months, setMonths] = useState(deal.contractMonths === null ? '' : String(deal.contractMonths));
  const mutation = useUpdateDealCommercialTermsMutation();
  const monthValue = months.trim() ? Number(months) : null;
  const valid = amount(price) !== null && (monthValue === null || (Number.isInteger(monthValue) && monthValue > 0));
  const save = async () => {
    try {
      await mutation.mutateAsync({ id: deal.id, update: { finalPrice: amount(price)!, contractMonths: monthValue } });
      await onSaved('Đã lưu giá thuê và thời hạn.');
    } catch (error) { failed(error, 'Không lưu được giá thuê và thời hạn.'); }
  };
  return <Stack spacing={1.5}>
    <Box sx={fieldGrid}>
      <TextField label="Giá thuê / tháng" type="number" value={price} onChange={(event) => setPrice(event.target.value)}
        slotProps={{ htmlInput: { min: 0, step: 100000 } }} helperText={moneyHint(price)} />
      <TextField label="Thời hạn hợp đồng (tháng)" type="number" value={months} onChange={(event) => setMonths(event.target.value)}
        slotProps={{ htmlInput: { min: 1, step: 1 } }} />
    </Box>
    <Stack direction="row" spacing={1}>
      {[6, 12].map((value) => <Button key={value} variant={months === String(value) ? 'contained' : 'outlined'} color="secondary" onClick={() => setMonths(String(value))}>{value} tháng</Button>)}
      <Box sx={{ flex: 1 }} />
      <Button variant="contained" disabled={!valid || mutation.isPending} onClick={() => void save()}>{mutation.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
    </Stack>
  </Stack>;
}

function SignStep({ deal, onSaved }: StepProps) {
  const mutation = useUpdateDealContractDepositMutation();
  const save = async (contractSigned: boolean) => {
    try {
      await mutation.mutateAsync({ id: deal.id, update: { contractSigned, depositRequiredAmount: deal.depositRequiredAmount, depositPaidAmount: deal.depositPaidAmount } });
      await onSaved(contractSigned ? 'Đã ghi nhận khách ký hợp đồng.' : 'Đã bỏ xác nhận ký hợp đồng.');
    } catch (error) { failed(error, 'Không cập nhật được hợp đồng.'); }
  };
  return <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
    <Typography variant="body2">
      {deal.contractSigned
        ? `Đã ký${deal.contractSignedAt ? `, ghi nhận lúc ${new Date(deal.contractSignedAt).toLocaleString('vi-VN')}` : ''}.`
        : 'Bấm xác nhận khi khách đã ký hợp đồng thuê.'}
    </Typography>
    {deal.contractSigned
      ? <Button color="error" disabled={mutation.isPending} onClick={() => void save(false)}>Bỏ xác nhận ký</Button>
      : <Button variant="contained" disabled={mutation.isPending} onClick={() => void save(true)}>{mutation.isPending ? 'Đang lưu…' : 'Khách đã ký'}</Button>}
  </Stack>;
}

function DepositStep({ deal, onSaved }: StepProps) {
  const [required, setRequired] = useState(deal.depositRequiredAmount === null ? '' : String(deal.depositRequiredAmount));
  const [paid, setPaid] = useState(String(deal.depositPaidAmount));
  const mutation = useUpdateDealContractDepositMutation();
  const requiredAmount = amount(required);
  const paidAmount = amount(paid);
  const valid = paidAmount !== null && (!required.trim() || Boolean(requiredAmount));
  const save = async () => {
    try {
      await mutation.mutateAsync({ id: deal.id, update: { contractSigned: deal.contractSigned, depositRequiredAmount: requiredAmount, depositPaidAmount: paidAmount! } });
      await onSaved('Đã lưu tiền cọc.');
    } catch (error) { failed(error, 'Không lưu được tiền cọc.'); }
  };
  return <Stack spacing={1.5}>
    <Box sx={fieldGrid}>
      <TextField label="Cọc cần đóng" type="number" value={required} onChange={(event) => setRequired(event.target.value)}
        slotProps={{ htmlInput: { min: 0, step: 100000 } }} helperText={moneyHint(required)} />
      <TextField label="Đã nhận" type="number" value={paid} onChange={(event) => setPaid(event.target.value)}
        slotProps={{ htmlInput: { min: 0, step: 100000 } }} helperText={moneyHint(paid)} />
    </Box>
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {!required.trim() && deal.finalPrice > 0 && <Button variant="outlined" color="secondary" onClick={() => setRequired(String(deal.finalPrice))}>Cọc 1 tháng</Button>}
      {requiredAmount !== null && paidAmount !== requiredAmount && <Button variant="outlined" color="secondary" onClick={() => setPaid(required)}>Đã nhận đủ</Button>}
      <Box sx={{ flex: 1 }} />
      <Button variant="contained" disabled={!valid || mutation.isPending} onClick={() => void save()}>{mutation.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
    </Stack>
    <Typography variant="caption" color="text.secondary">Khi khách đã ký và đóng đủ cọc, căn tự chuyển sang Đang thuê.</Typography>
  </Stack>;
}

function ScheduleStep({ deal, onSaved }: StepProps) {
  const [start, setStart] = useState(deal.rentalStartDate || '');
  const [end, setEnd] = useState(deal.rentalEndDate || '');
  const mutation = useUpdateDealRentalScheduleMutation();
  const suggested = deal.contractMonths && start ? rentalEndForMonths(start, deal.contractMonths) : '';
  const warning = rentalTermWarning(deal.contractMonths, start || null, end || null);
  const save = async () => {
    try {
      await mutation.mutateAsync({ id: deal.id, update: { rentalStartDate: start || null, rentalEndDate: end || null } });
      await onSaved('Đã lưu ngày ở.');
    } catch (error) { failed(error, 'Không lưu được ngày ở.'); }
  };
  return <Stack spacing={1.5}>
    <Box sx={fieldGrid}>
      <DatePickerField label="Ngày bắt đầu ở" value={start} maxDate={end || undefined} disabled={mutation.isPending}
        onChange={(value) => { setStart(value); if (!value) setEnd(''); }} />
      <DatePickerField label="Ngày kết thúc" value={end} minDate={start || undefined} disabled={mutation.isPending || !start} onChange={setEnd} />
    </Box>
    {warning && <Alert severity="warning">{warning}</Alert>}
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {suggested && suggested !== end && <Button variant="outlined" color="secondary" onClick={() => setEnd(suggested)}>
        Đủ {deal.contractMonths} tháng: {formatDealDate(suggested)}
      </Button>}
      <Box sx={{ flex: 1 }} />
      <Button variant="contained" disabled={mutation.isPending || (!start && !deal.rentalStartDate)} onClick={() => void save()}>{mutation.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
    </Stack>
  </Stack>;
}
