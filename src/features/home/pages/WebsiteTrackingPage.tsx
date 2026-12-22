import { useState } from 'react';
import { Alert, Box, Button, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  MAX_GOOGLE_ADS_CONVERSIONS, MAX_TRACKING_SNIPPET_LENGTH, parseWebsiteSnippets, resolveWebsiteTracking, websiteScriptSlots, websiteTrackingSchema,
  type WebsiteScriptSlot, type WebsiteTrackingSettings,
} from '@tinyhouse/contracts';
import { CircleCheck, CircleDashed, Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm, zodResolver } from '../../../app/forms';
import { CmsPageHeader, CmsPanel, CmsQueueTabs, CmsSaveBar } from '../../../components/cms';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { toast } from '../../../lib/toast';
import { readWebsiteTracking, saveWebsiteTracking, websiteTrackingKey } from '../api/websiteTracking';

const SLOTS: Record<WebsiteScriptSlot, { label: string; hint: string }> = {
  header: { label: 'Header', hint: 'Trong thẻ head, tải sớm nhất. Google khuyên đặt đoạn cài GTM ở đây.' },
  bodyTop: { label: 'Đầu body', hint: 'Ngay khi nội dung trang bắt đầu.' },
  bodyBottom: { label: 'Cuối body', hint: 'Sau khi nội dung trang kết thúc.' },
  footer: { label: 'Footer', hint: 'Ở phần chân trang.' },
};
const SLOT_ORDER: readonly WebsiteScriptSlot[] = ['header', 'bodyTop', 'bodyBottom', 'footer'];
const emptySlots = { header: '', footer: '', bodyTop: '', bodyBottom: '' };
const codeSx = { '& input, & textarea': { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 14 } } as const;

export function WebsiteTrackingPage() {
  const query = useQuery({ queryKey: websiteTrackingKey, queryFn: readWebsiteTracking });
  return <Stack spacing={2}>
    <CmsPageHeader title="Mã quảng cáo" description="Đo lượt truy cập và lượt gửi form trên Trang chủ bằng Google Tag Manager và Google Ads." />
    {query.isPending ? <LoadingState label="Đang tải mã quảng cáo…" minHeight={280} />
      : !query.data ? <ErrorState title="Không tải được mã quảng cáo" description="Vui lòng thử lại."
        action={<Button variant="outlined" color="secondary" onClick={() => void query.refetch()}>Thử lại</Button>} />
      : <TrackingForm initialSettings={query.data} />}
  </Stack>;
}

/** Names what was recognised in pasted code, so staff see at once whether it will run. */
function snippetSummary(source: string) {
  if (!source.trim()) return null;
  const snippets = parseWebsiteSnippets(source);
  if (!snippets?.length) return null;
  const container = snippets.find((snippet) => 'gtmId' in snippet);
  const conversions = snippets.filter((snippet) => 'conversion' in snippet).length;
  return [container && 'gtmId' in container && `GTM ${container.gtmId}`, conversions && `${conversions} mã chuyển đổi`].filter(Boolean).join(' và ');
}

function Status({ on, title, detail }: { on: boolean; title: string; detail: string }) {
  return <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', flex: '1 1 260px', p: 2, border: 1, borderColor: 'divider', borderRadius: '12px', bgcolor: 'background.paper' }}>
    <Box sx={{ display: 'flex', color: on ? 'success.main' : 'text.disabled' }}>{on ? <CircleCheck size={24} /> : <CircleDashed size={24} />}</Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{detail}</Typography>
    </Box>
  </Stack>;
}

function TrackingForm({ initialSettings }: { initialSettings: WebsiteTrackingSettings }) {
  const cache = useQueryClient();
  const [slot, setSlot] = useState<WebsiteScriptSlot>(() =>
    SLOT_ORDER.find((key) => initialSettings.scriptSlots?.[key]) || 'header');
  const { register, control, handleSubmit, reset, watch, formState: { errors, isDirty } } = useForm<WebsiteTrackingSettings>({
    mode: 'onBlur', resolver: zodResolver(websiteTrackingSchema),
    defaultValues: { ...initialSettings, scriptSlots: initialSettings.scriptSlots ?? emptySlots },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'conversions' });
  const slots = watch('scriptSlots') ?? emptySlots;
  const running = resolveWebsiteTracking(initialSettings);
  const save = useMutation({
    mutationFn: saveWebsiteTracking,
    onSuccess: (settings) => {
      cache.setQueryData(websiteTrackingKey, settings);
      reset({ ...settings, scriptSlots: settings.scriptSlots ?? emptySlots });
      toast.success('Đã lưu mã quảng cáo.');
    },
    onError: () => toast.error('Không lưu được mã quảng cáo. Vui lòng thử lại.'),
  });
  const busy = save.isPending;

  return <Stack component="form" noValidate spacing={2} onSubmit={handleSubmit((settings) => save.mutate(settings), (issues) => {
    const broken = SLOT_ORDER.find((key) => issues.scriptSlots?.[key]);
    if (broken) setSlot(broken);
    toast.error('Một số mã chưa đúng. Kiểm tra ô được đánh dấu đỏ.');
  })}>
    <Stack direction="row" useFlexGap sx={{ gap: 2, flexWrap: 'wrap' }}>
      <Status on={Boolean(running.gtm)} title="Google Tag Manager" detail={running.gtm ? `Đang chạy ${running.gtm.id}, vị trí ${SLOTS[running.gtm.slot].label}` : 'Chưa bật'} />
      <Status on={running.conversions.length > 0} title="Chuyển đổi Google Ads" detail={running.conversions.length ? `${running.conversions.length} mã chạy khi khách gửi form thành công` : 'Chưa có mã nào'} />
    </Stack>

    <CmsPanel title="Google Tag Manager">
      <Controller name="gtmId" control={control} render={({ field: { ref, value, onChange, ...field } }) => <TextField
        {...field} inputRef={ref} value={value ?? ''} onChange={(event) => onChange(event.target.value || null)}
        label="Mã GTM" placeholder="GTM-XXXXXXX" disabled={busy} error={Boolean(errors.gtmId)}
        helperText={errors.gtmId?.message ?? 'Chỉ cần nhập mã này là đủ để chạy GTM.'}
        sx={{ maxWidth: 420, mt: 0.5, ...codeSx }} slotProps={{ htmlInput: { maxLength: 32, spellCheck: false, autoCapitalize: 'off' } }} />} />
    </CmsPanel>

    <CmsPanel title="Chuyển đổi Google Ads" action={<Button size="small" color="secondary" startIcon={<Plus size={16} />}
      disabled={busy || fields.length >= MAX_GOOGLE_ADS_CONVERSIONS} onClick={() => append({ sendTo: '', value: 1, currency: 'VND' })}>Thêm mã</Button>}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: fields.length ? 2 : 0 }}>
        {fields.length ? 'Mỗi mã được gửi một lần khi khách gửi form trên Trang chủ thành công.' : 'Chưa có mã nào. Bấm Thêm mã để bắt đầu đo lượt gửi form.'}
      </Typography>
      <Stack spacing={1.5}>
        {fields.map((field, index) => {
          const row = errors.conversions?.[index];
          const { ref: sendToRef, ...sendTo } = register(`conversions.${index}.sendTo`);
          const { ref: valueRef, ...value } = register(`conversions.${index}.value`, { valueAsNumber: true });
          const { ref: currencyRef, ...currency } = register(`conversions.${index}.currency`);
          return <Box key={field.id} role="group" aria-label={`Mã chuyển đổi ${index + 1}`} sx={{ display: 'grid', gap: 1.5, alignItems: 'start',
            gridTemplateColumns: { xs: 'minmax(0, 1fr) minmax(0, 1fr) 44px', sm: 'minmax(0, 1fr) 120px 100px 44px' } }}>
            <TextField label="Mã chuyển đổi" placeholder="AW-123456789/NhanChuyenDoi" {...sendTo} inputRef={sendToRef} disabled={busy} error={Boolean(row?.sendTo)} helperText={row?.sendTo?.message}
              sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, ...codeSx }} slotProps={{ htmlInput: { maxLength: 150, spellCheck: false, autoCapitalize: 'off' }, inputLabel: { shrink: true } }} />
            <TextField label="Giá trị" type="number" {...value} inputRef={valueRef} disabled={busy} error={Boolean(row?.value)} helperText={row?.value?.message} slotProps={{ htmlInput: { min: 0, step: 'any' }, inputLabel: { shrink: true } }} />
            <TextField label="Tiền tệ" {...currency} inputRef={currencyRef} disabled={busy} error={Boolean(row?.currency)} helperText={row?.currency?.message} slotProps={{ htmlInput: { maxLength: 3, spellCheck: false }, inputLabel: { shrink: true } }} />
            <Tooltip title="Xóa mã"><span><IconButton aria-label={`Xóa mã chuyển đổi ${index + 1}`} disabled={busy} onClick={() => remove(index)} sx={{ width: 44, height: 44 }}><Trash2 size={18} /></IconButton></span></Tooltip>
          </Box>;
        })}
      </Stack>
    </CmsPanel>

    <CmsPanel title="Dán nguyên đoạn mã từ Google" flush>
      <CmsQueueTabs label="Vị trí đặt mã" value={slot} onChange={setSlot}
        tabs={SLOT_ORDER.map((key) => ({ value: key, label: `${SLOTS[key].label}${slots[key]?.trim() ? ' •' : ''}` }))} />
      <Stack spacing={1.5} sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">{SLOTS[slot].hint}</Typography>
        {websiteScriptSlots.filter((key) => key === slot).map((key) => <Controller key={key} name={`scriptSlots.${key}`} control={control} render={({ field: { ref, value, ...field } }) => {
          const recognised = snippetSummary(value ?? '');
          const error = errors.scriptSlots?.[key]?.message;
          return <>
            <TextField {...field} inputRef={ref} value={value ?? ''} multiline minRows={9} maxRows={20} disabled={busy} error={Boolean(error)}
              placeholder={'<!-- Google Tag Manager -->\n<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-XXXXXXX"></script>'}
              slotProps={{ htmlInput: { 'aria-label': `Mã đặt ở ${SLOTS[key].label}`, maxLength: MAX_TRACKING_SNIPPET_LENGTH, spellCheck: false, autoCapitalize: 'off' } }} sx={codeSx} />
            {error ? <Alert severity="error">{error}</Alert>
              : recognised ? <Alert severity="success">Đã nhận ra {recognised}.</Alert>
              : value?.trim() ? <Alert severity="warning">Chưa nhận ra đoạn mã này. Hiện hỗ trợ đoạn cài GTM và đoạn chuyển đổi Google Ads.</Alert> : null}
          </>;
        }} />)}
        <Typography variant="caption" color="text.secondary">Nếu dán đoạn cài GTM ở đây, website dùng đoạn này thay cho Mã GTM phía trên. Chỉ đặt GTM tại một vị trí.</Typography>
      </Stack>
    </CmsPanel>

    <CmsSaveBar dirty={isDirty} saving={busy} onReset={() => reset()} />
  </Stack>;
}
