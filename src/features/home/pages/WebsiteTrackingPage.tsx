import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, CircularProgress, Divider, IconButton, Paper, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MAX_GOOGLE_ADS_CONVERSIONS, MAX_TRACKING_SNIPPET_LENGTH, websiteScriptSlots, websiteTrackingSchema, type WebsiteScriptSlot, type WebsiteTrackingSettings } from '@tinyhouse/contracts';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { CmsFilterField, CmsPageHeader } from '../../../components/cms';
import { toast } from '../../../lib/toast';
import { readWebsiteTracking, saveWebsiteTracking, websiteTrackingKey } from '../api/websiteTracking';

const slotLabels: Record<WebsiteScriptSlot, string> = {
  header: 'Header Scripts', footer: 'Footer Scripts', bodyTop: 'Body Scripts – Top', bodyBottom: 'Body Scripts – Bottom',
};
const emptySlots = { header: '', footer: '', bodyTop: '', bodyBottom: '' };

export function WebsiteTrackingPage() {
  const query = useQuery({ queryKey: websiteTrackingKey, queryFn: readWebsiteTracking });

  return <Stack spacing={2}>
    <CmsPageHeader title="Mã theo dõi quảng cáo" description="Cấu hình Google Tag Manager và chuyển đổi Google Ads cho Trang chủ." />
    {query.isPending && <Box sx={{ py: 3 }}><CircularProgress size={24} aria-label="Đang tải cấu hình" /></Box>}
    {query.isError && !query.data && <Alert severity="error"
      action={<Button color="inherit" onClick={() => void query.refetch()}>Thử lại</Button>}>
      Không tải được cấu hình theo dõi.
    </Alert>}
    {query.data && <TrackingForm initialSettings={query.data} />}
  </Stack>;
}

function TrackingForm({ initialSettings }: { initialSettings: WebsiteTrackingSettings }) {
  const cache = useQueryClient();
  const { register, control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<WebsiteTrackingSettings>({
    mode: 'onBlur', resolver: zodResolver(websiteTrackingSchema),
    defaultValues: { ...initialSettings, scriptSlots: initialSettings.scriptSlots ?? emptySlots },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'conversions' });
  const save = useMutation({
    mutationFn: saveWebsiteTracking,
    onSuccess: settings => {
      cache.setQueryData(websiteTrackingKey, settings);
      reset(settings);
      toast.success('Đã lưu mã theo dõi quảng cáo.');
    },
    onError: () => toast.error('Không lưu được mã theo dõi. Vui lòng thử lại.'),
  });

  return <Paper component="form" noValidate variant="outlined" onSubmit={handleSubmit(settings => save.mutate(settings))}
    sx={{ p: { xs: 2, sm: 3 }, width: '100%', maxWidth: 960, '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': { height: 44 } }}>
    <Stack spacing={3}>
      <Stack spacing={2}>
        <Stack spacing={0.5}>
          <Typography component="h2" variant="h6">Dán mã theo vị trí</Typography>
          <Typography variant="body2" color="text.secondary">
            Dán đoạn cài GTM hoặc đoạn chuyển đổi Google Ads. GTM dùng vị trí đã chọn trên Trang chủ. Google Ads chạy sau khi form Trang chủ gửi thành công.
          </Typography>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          {websiteScriptSlots.map(slot => <Controller key={slot} name={`scriptSlots.${slot}`} control={control}
            render={({ field: { ref, value, ...field } }) => <CmsFilterField {...field} inputRef={ref} value={value ?? ''}
              label={slotLabels[slot]} multiline minRows={4} maxRows={10} disabled={save.isPending}
              error={Boolean(errors.scriptSlots?.[slot])} helperText={errors.scriptSlots?.[slot]?.message}
              slotProps={{ htmlInput: { maxLength: MAX_TRACKING_SNIPPET_LENGTH, spellCheck: false, autoCapitalize: 'off' } }}
              sx={{ '& textarea': { fontFamily: 'monospace', fontSize: '0.875rem' } }} />}
          />)}
        </Box>
      </Stack>
      <Divider />
      <Stack spacing={1.5}>
        <Typography component="h2" variant="h6">Google Tag Manager</Typography>
        <Controller name="gtmId" control={control} render={({ field: { ref, value, onChange, ...field } }) => <CmsFilterField
          {...field} inputRef={ref} value={value ?? ''} onChange={event => onChange(event.target.value || null)}
          label="Mã vùng chứa GTM" placeholder="GTM-XXXXXXX" disabled={save.isPending} error={Boolean(errors.gtmId)}
          helperText={errors.gtmId?.message ?? 'Nếu đã dán đoạn cài GTM ở trên, website sẽ dùng đoạn đó. Xóa mã ở cả hai chỗ để tắt GTM.'}
          sx={{ maxWidth: 490 }} slotProps={{ htmlInput: { maxLength: 32, spellCheck: false, autoCapitalize: 'off' } }} />}
        />
      </Stack>
      <Divider />
      <Stack spacing={2}>
        <Stack spacing={0.5}>
          <Typography component="h2" variant="h6">Chuyển đổi Google Ads</Typography>
          <Typography variant="body2" color="text.secondary">
            Các mã dưới đây chạy khi form tư vấn hoặc popup trên Trang chủ gửi thành công. Mỗi tài khoản Google Ads cần Google tag tương ứng trong vùng chứa GTM đã xuất bản.
          </Typography>
        </Stack>
        {fields.map((field, index) => {
          const rowErrors = errors.conversions?.[index];
          const { ref: sendToRef, ...sendTo } = register(`conversions.${index}.sendTo`);
          const { ref: valueRef, ...value } = register(`conversions.${index}.value`, { valueAsNumber: true });
          const { ref: currencyRef, ...currency } = register(`conversions.${index}.currency`);

          return <Box key={field.id} role="group" aria-label={`Mã chuyển đổi ${index + 1}`}
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'flex-start', py: 0.75 }}>
            <CmsFilterField label="Mã chuyển đổi (send_to)" placeholder="AW-123456789/NhanChuyenDoi" {...sendTo}
              inputRef={sendToRef} disabled={save.isPending} error={Boolean(rowErrors?.sendTo)} helperText={rowErrors?.sendTo?.message}
              sx={{ flex: '1 1 310px' }} slotProps={{ htmlInput: { maxLength: 150, spellCheck: false, autoCapitalize: 'off' } }} />
            <CmsFilterField label="Giá trị" type="number" {...value} inputRef={valueRef} disabled={save.isPending}
              error={Boolean(rowErrors?.value)} helperText={rowErrors?.value?.message} sx={{ flex: '1 1 112px' }}
              slotProps={{ htmlInput: { min: 0, step: 'any' } }} />
            <CmsFilterField label="Tiền tệ" placeholder="VND" {...currency} inputRef={currencyRef} disabled={save.isPending}
              error={Boolean(rowErrors?.currency)} helperText={rowErrors?.currency?.message} sx={{ flex: '1 1 112px' }}
              slotProps={{ htmlInput: { maxLength: 3, spellCheck: false } }} />
            <IconButton type="button" aria-label={`Xóa mã chuyển đổi ${index + 1}`} disabled={save.isPending}
              onClick={() => remove(index)} sx={{ width: 44, height: 44 }}>
              <Trash2 size={18} />
            </IconButton>
          </Box>;
        })}
        {!fields.length && <Typography variant="body2" color="text.secondary">Chưa có mã chuyển đổi.</Typography>}
        <Button type="button" variant="outlined" startIcon={<Plus size={16} />}
          disabled={save.isPending || fields.length >= MAX_GOOGLE_ADS_CONVERSIONS}
          onClick={() => append({ sendTo: '', value: 1, currency: 'VND' })} sx={{ alignSelf: 'flex-start', minHeight: 44 }}>
          Thêm mã chuyển đổi
        </Button>
      </Stack>
      <Divider />
      <Button type="submit" variant="contained" loading={save.isPending} disabled={!isDirty}
        sx={{ alignSelf: 'flex-start', minHeight: 44 }}>Lưu cấu hình</Button>
    </Stack>
  </Paper>;
}
