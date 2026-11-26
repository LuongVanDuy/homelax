import { useEffect, useId, useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, FormHelperText, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowRight, CheckCircle2, Send } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { toast } from '../../lib/toast';
import { IntakeSubmitError, PublicIntakeSubmission, type PublicIntakeValues } from './publicIntake';
import { collaboratorGroups, consultationIntake, consultationNeeds, intakeFormFieldsSchema, intakeFormSchema } from './homeConsultation';
import { publicAuthFormSx, publicAuthSubmitSx } from '../auth/components/authFormStyles';

const headings = {
  landlord_consultation: 'Đăng ký tư vấn miễn phí', collaborator_registration: 'Đăng ký làm CTV',
  collaborator_consultation: 'Tư vấn cộng tác viên', general_contact: 'Liên hệ Homelax',
};

/**
 * `appearance="feature"` renders the borderless, 50px-input style of the public sign-up form,
 * with paired fields side by side from the sm breakpoint. Other pages keep the outlined card.
 */
export function PublicIntakeForm({ kind, consultation = false, collaborator = false, appearance = 'card', title, description, showHeader = true, submitLabel = 'Gửi yêu cầu', onSubmitted }: {
  kind: PublicIntakeValues['kind']; consultation?: boolean; appearance?: 'card' | 'feature'; title?: string; description?: string;
  /** CTV registration fields (group, referral channel, contact consent) instead of the free-text need. */
  collaborator?: boolean;
  /** false keeps the heading for assistive tech only, when the page shows its own heading beside the form. */
  showHeader?: boolean; submitLabel?: string;
  /** Called once after the server confirms the request (e.g. ad conversion tracking). */
  onSubmitted?: (receiptId: string) => void;
}) {
  const feature = appearance === 'feature';
  const titleId = useId();
  const [submission, setSubmission] = useState(() => new PublicIntakeSubmission());
  const [failure, setFailure] = useState<IntakeSubmitError | null>(null);
  const [retryAt, setRetryAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [received, setReceived] = useState(false);
  const { register, control, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof intakeFormFieldsSchema>, unknown, z.output<typeof intakeFormFieldsSchema>>({
    resolver: zodResolver(intakeFormSchema(consultation, collaborator)), defaultValues: { kind, name: '', phone: '', need: '', address: '', consultationNeed: '', collaboratorGroup: '', channel: '', consent: false },
  });
  const locked = isSubmitting || Boolean(failure?.uncertain);

  useEffect(() => {
    if (!retryAt) return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  const bare = consultation || feature;
  return <Paper component="section" variant="outlined" aria-labelledby={titleId} sx={{ p: bare ? 0 : { xs: 2.5, sm: 3 }, border: bare ? 0 : undefined, bgcolor: feature ? 'transparent' : undefined, minWidth: 0, color: 'text.primary' }}>
    <Stack spacing={feature ? 3 : 2.5}>
      <Box sx={showHeader ? undefined : { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
        <Typography id={titleId} component="h2" variant="h5" sx={{ fontWeight: feature ? 700 : 800, ...(feature && { fontSize: { xs: '1.5rem', md: '1.75rem' }, letterSpacing: '-.02em' }) }}>{title ?? (consultation ? 'Homelax tư vấn cho bạn' : headings[kind])}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, ...(feature && { fontSize: '.9375rem' }) }}>{description ?? 'Để lại thông tin để Homelax liên hệ với bạn.'}</Typography>
      </Box>
      {received ? <Stack spacing={2} role="status">
        <Box sx={{ color: 'success.main' }}><CheckCircle2 size={32} aria-hidden="true" /></Box>
        <Typography sx={{ fontWeight: 700 }}>Đã tiếp nhận yêu cầu của bạn</Typography>
        <Typography variant="body2" color="text.secondary">{kind === 'collaborator_registration'
          ? 'Homelax sẽ xem xét đăng ký và liên hệ với bạn. Tài khoản CTV cần được quản trị viên duyệt.'
          : 'Homelax sẽ liên hệ với bạn theo số điện thoại đã cung cấp.'}</Typography>
        <Button variant="outlined" onClick={() => {
          setSubmission(new PublicIntakeSubmission()); setReceived(false); setFailure(null); setRetryAt(0); setRemaining(0);
          reset({ kind, name: '', phone: '', need: '', address: '', consultationNeed: '', collaboratorGroup: '', channel: '', consent: false });
        }}>Gửi yêu cầu khác</Button>
      </Stack> : <Box component="form" noValidate aria-labelledby={titleId} aria-busy={isSubmitting}
        onSubmit={event => { void handleSubmit(async values => {
          try {
            const receipt = await submission.submit(consultationIntake(values, consultation));
            setReceived(true); setFailure(null);
            toast.success('Homelax đã tiếp nhận yêu cầu của bạn.');
            try { onSubmitted?.(receipt.receiptId); } catch { /* Tracking must never affect the confirmed submission. */ }
          } catch (error) {
            const result = error instanceof IntakeSubmitError ? error : new IntakeSubmitError('Chưa thể gửi yêu cầu. Vui lòng thử lại.', true);
            setFailure(result); setRemaining(result.retryAfterSeconds); setRetryAt(result.retryAfterSeconds ? Date.now() + result.retryAfterSeconds * 1000 : 0);
            toast.error(result.message);
          }
        })(event); }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: feature ? { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } : 'minmax(0, 1fr)',
          '& > .intake-wide': { gridColumn: '1 / -1' }, ...(feature && publicAuthFormSx) }}>
          <TextField {...register('name')} label="Họ và tên" required fullWidth autoComplete="name"
            error={Boolean(errors.name)} helperText={errors.name?.message} slotProps={{ input: { readOnly: locked }, htmlInput: { maxLength: 160 } }} />
          <TextField {...register('phone')} label="Số điện thoại" type="tel" required fullWidth autoComplete="tel"
            error={Boolean(errors.phone)} helperText={errors.phone?.message} slotProps={{ input: { readOnly: locked }, htmlInput: { maxLength: 32 } }} />
          {consultation && <>
            <TextField {...register('address')} className="intake-wide" label="Địa chỉ / khu vực" required fullWidth autoComplete="street-address"
              error={Boolean(errors.address)} helperText={errors.address?.message} slotProps={{ input: { readOnly: locked }, htmlInput: { maxLength: 320 } }} />
            <Controller name="consultationNeed" control={control} render={({ field }) => <TextField {...field} className="intake-wide" value={field.value ?? ''} select label="Bạn cần tư vấn về" required fullWidth
              error={Boolean(errors.consultationNeed)} helperText={errors.consultationNeed?.message} slotProps={{ input: { readOnly: locked } }}>
              {Object.entries(consultationNeeds).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>} />
          </>}
          {collaborator && <>
            <Controller name="collaboratorGroup" control={control} render={({ field }) => <TextField {...field} value={field.value ?? ''} select label="Nhóm CTV" fullWidth slotProps={{ input: { readOnly: locked } }}>
              {Object.entries(collaboratorGroups).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>} />
            <TextField {...register('channel')} label="Kênh giới thiệu khách" fullWidth
              error={Boolean(errors.channel)} helperText={errors.channel?.message} slotProps={{ input: { readOnly: locked }, htmlInput: { maxLength: 200 } }} />
            <Controller name="consent" control={control} render={({ field }) => <Box className="intake-wide">
              <FormControlLabel label="Đồng ý để Homelax liên hệ với tôi" disabled={locked}
                control={<Checkbox checked={Boolean(field.value)} onChange={event => field.onChange(event.target.checked)} onBlur={field.onBlur} />} />
              {errors.consent && <FormHelperText error>{errors.consent.message}</FormHelperText>}
            </Box>} />
          </>}
          {!collaborator && <TextField {...register('need')} className="intake-wide" label={consultation ? 'Ghi chú (không bắt buộc)' : 'Nhu cầu (không bắt buộc)'} multiline minRows={consultation ? 2 : 3} maxRows={6} fullWidth
            error={Boolean(errors.need)} helperText={errors.need?.message} slotProps={{ input: { readOnly: locked }, htmlInput: { maxLength: consultation ? 3500 : 4000 } }} />}
          {failure && <Alert className="intake-wide" severity="warning" role="alert">{failure.message}{remaining > 0 && ` Có thể gửi lại sau ${remaining} giây.`}</Alert>}
          <Button type="submit" className="intake-wide" variant="contained" fullWidth disabled={isSubmitting || remaining > 0} sx={feature ? { ...publicAuthSubmitSx, mt: .5 } : { minHeight: 44 }}
            startIcon={<Send size={17} />} endIcon={!isSubmitting && <ArrowRight size={17} />}>
            {isSubmitting ? 'Đang gửi…' : remaining > 0 ? `Vui lòng chờ ${remaining} giây` : failure ? 'Gửi lại yêu cầu' : submitLabel}
          </Button>
        </Box>
      </Box>}
    </Stack>
  </Paper>;
}
