import { useState } from 'react';
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { Plus, Save, Trash2 } from 'lucide-react';
import { SHOP_MAX_HIGHLIGHTS, shopSettingsSchema, type ShopSettings } from '@tinyhouse/contracts';
import { Controller, useFieldArray, useForm, zodResolver } from '../../app/forms';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { publicSite } from '../../components/public/publicSite';
import { toast } from '../../lib/toast';
import { ApiClient } from '../../services/apiClient';
import { compressImageClientSide } from '../../utils/imageCompressor';
import { RoomDescriptionEditor } from '../rooms/components/RoomDescriptionEditor';
import { shopError, useAdminShopSettings, useShopWrite } from './shop.api';

type ImageField = 'bannerImage' | 'heroImage';

function SettingsForm({ settings }: { settings: ShopSettings }) {
  const save = useShopWrite();
  const [uploading, setUploading] = useState<ImageField | null>(null);
  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors, isDirty } } = useForm<ShopSettings>({
    resolver: zodResolver(shopSettingsSchema), defaultValues: settings,
  });
  const highlights = useFieldArray({ control, name: 'highlights' });
  const busy = save.isPending || !!uploading;
  const banner = watch('bannerImage');
  const hero = watch('heroImage');
  const uploadButton = (field: ImageField, label: string, maxDimension: number) => <Button component="label" variant="outlined" disabled={busy} sx={{ alignSelf: 'flex-start' }}>
    {uploading === field ? 'Đang tải ảnh…' : label}
    <input hidden type="file" accept="image/*" onChange={async event => {
      const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setUploading(field);
      try { const { base64 } = await compressImageClientSide(file, { maxDimension, quality: .85 }); const result = await ApiClient.post('/v2/upload', { image: base64, fileName: file.name }) as { url: string }; setValue(field, result.url, { shouldDirty: true, shouldValidate: true }); }
      catch (error) { toast.error(shopError(error)); } finally { setUploading(null); }
    }} />
  </Button>;
  return <Box component="form" onSubmit={handleSubmit(async input => {
    try { const saved = await save.mutateAsync({ path: 'settings', method: 'put', body: input }) as ShopSettings; reset(saved); toast.success('Đã lưu cài đặt gian hàng.'); }
    catch (error) { toast.error(shopError(error)); }
  })}>
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}><Stack spacing={3}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>Hiển thị</Typography>
      <Controller control={control} name="displayMode" render={({ field }) => <TextField {...field} select label="Khi khách bấm vào sản phẩm" disabled={busy}
        helperText="Cửa sổ nhanh: mở ảnh, giá và nút Zalo ngay trên trang. Trang chi tiết: mở trang riêng có mô tả đầy đủ.">
        <MenuItem value="popup">Mở cửa sổ nhanh (popup)</MenuItem>
        <MenuItem value="page">Mở trang chi tiết sản phẩm</MenuItem>
      </TextField>} />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField {...register('pageTitle')} label="Tiêu đề trang" required fullWidth error={!!errors.pageTitle} helperText={errors.pageTitle?.message} disabled={busy} />
        <TextField {...register('contactPhone')} label="Số Zalo / Hotline gian hàng" fullWidth error={!!errors.contactPhone} disabled={busy}
          helperText={errors.contactPhone?.message || `Để trống sẽ dùng số Homelax ${publicSite.phone}.`} />
      </Stack>
      <TextField {...register('pageIntro')} label="Mô tả ngắn dưới tiêu đề" multiline minRows={2} error={!!errors.pageIntro} helperText={errors.pageIntro?.message} disabled={busy} />

      <Typography variant="h6" sx={{ fontWeight: 800, pt: 1 }}>Ảnh đầu trang</Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
        <Stack spacing={1.5} sx={{ flex: 1 }}>
          <TextField {...register('heroImage')} label="Đường dẫn ảnh đầu trang" error={!!errors.heroImage} helperText={errors.heroImage?.message || 'Ảnh ngang, khoảng 1920 × 720 px, nằm sau tiêu đề trang. Để trống sẽ dùng nền màu thương hiệu.'} disabled={busy} />
          {uploadButton('heroImage', 'Tải ảnh đầu trang', 1920)}
        </Stack>
        {hero && <Box component="img" src={hero} alt="Ảnh đầu trang gian hàng" sx={{ width: 260, aspectRatio: '8 / 3', objectFit: 'cover', borderRadius: 2, border: 1, borderColor: 'divider' }} />}
      </Stack>

      <Typography variant="h6" sx={{ fontWeight: 800, pt: 1 }}>Điểm nổi bật</Typography>
      <Alert severity="info">Tối đa {SHOP_MAX_HIGHLIGHTS} cam kết hiện dưới ảnh đầu trang và cạnh giá sản phẩm, ví dụ “Giao hàng toàn quốc”. Chỉ ghi điều gian hàng thực sự đáp ứng; để trống thì ẩn.</Alert>
      {highlights.fields.map((item, index) => <Stack key={item.id} direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
        <TextField {...register(`highlights.${index}.title`)} label="Tiêu đề" required sx={{ flex: 1 }} error={!!errors.highlights?.[index]?.title} helperText={errors.highlights?.[index]?.title?.message} disabled={busy} />
        <TextField {...register(`highlights.${index}.text`)} label="Mô tả ngắn" sx={{ flex: 2 }} error={!!errors.highlights?.[index]?.text} helperText={errors.highlights?.[index]?.text?.message} disabled={busy} />
        <Button color="error" startIcon={<Trash2 size={16} />} onClick={() => highlights.remove(index)} disabled={busy} sx={{ height: 44 }}>Xóa</Button>
      </Stack>)}
      {highlights.fields.length < SHOP_MAX_HIGHLIGHTS && <Button startIcon={<Plus size={16} />} onClick={() => highlights.append({ title: '', text: '' })} disabled={busy} sx={{ alignSelf: 'flex-start' }}>Thêm điểm nổi bật</Button>}

      <Typography variant="h6" sx={{ fontWeight: 800, pt: 1 }}>Banner cạnh trang chi tiết</Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
        <Stack spacing={1.5} sx={{ flex: 1 }}>
          <TextField {...register('bannerImage')} label="Đường dẫn ảnh banner" error={!!errors.bannerImage} helperText={errors.bannerImage?.message || 'Ảnh dọc, khoảng 600 × 1500 px. Để trống để ẩn banner.'} disabled={busy} />
          {uploadButton('bannerImage', 'Tải ảnh banner', 1600)}
          <TextField {...register('bannerLink')} label="Liên kết khi bấm banner" error={!!errors.bannerLink} helperText={errors.bannerLink?.message || 'Ví dụ: /gian-hang hoặc https://… Để trống nếu không cần.'} disabled={busy} />
        </Stack>
        {banner && <Box component="img" src={banner} alt="Banner gian hàng" sx={{ width: 160, maxHeight: 400, objectFit: 'cover', borderRadius: 2, border: 1, borderColor: 'divider' }} />}
      </Stack>

      <Typography variant="h6" sx={{ fontWeight: 800, pt: 1 }}>Nội dung tab dùng chung</Typography>
      <Alert severity="info">Hai tab này giống nhau ở mọi sản phẩm. Để trống thì tab tương ứng sẽ ẩn.</Alert>
      <Controller control={control} name="shippingPolicy" render={({ field }) => <RoomDescriptionEditor label="Chính sách giao hàng" {...field} disabled={busy} error={errors.shippingPolicy?.message} />} />
      <Controller control={control} name="businessSupport" render={({ field }) => <RoomDescriptionEditor label="Hỗ trợ doanh nghiệp" {...field} disabled={busy} error={errors.businessSupport?.message} />} />
      <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={busy || !isDirty}>{save.isPending ? 'Đang lưu…' : 'Lưu cài đặt'}</Button>
      </Stack>
    </Stack></Paper>
  </Box>;
}

export function ShopSettingsPanel() {
  const settings = useAdminShopSettings();
  if (settings.isPending) return <LoadingState />;
  if (settings.isError) return <Alert severity="error" action={<Button onClick={() => void settings.refetch()}>Tải lại</Button>}>Không tải được cài đặt gian hàng.</Alert>;
  return <SettingsForm settings={settings.data} />;
}
