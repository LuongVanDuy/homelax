import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Box, Button, InputAdornment, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowLeft, Save } from 'lucide-react';
import { SHOP_MAX_PRODUCT_IMAGES, shopProductWriteSchema, type ShopAdminProduct, type ShopCategory, type ShopProductWrite } from '@tinyhouse/contracts';
import { CmsPageHeader } from '../../components/cms';
import { Controller, useForm, zodResolver } from '../../app/forms';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { toast } from '../../lib/toast';
import { BuildingImageGalleryField } from '../buildings/components/BuildingImageGalleryField';
import { RoomDescriptionEditor } from '../rooms/components/RoomDescriptionEditor';
import { shopError, useAdminShopProduct, useShopCategories, useShopWrite } from './shop.api';
import { shopSlugFromName } from './shopPresentation';

const parseMoney = (value: string) => { const digits = value.replace(/\D/g, ''); return digits ? Number(digits) : null; };
const showMoney = (value: number | null) => value === null ? '' : value.toLocaleString('vi-VN');

function ProductForm({ product, categories, onClose }: { product?: ShopAdminProduct; categories: ShopCategory[]; onClose: () => void }) {
  const save = useShopWrite();
  const { register, control, handleSubmit, setValue, getValues, formState: { errors, dirtyFields } } = useForm<ShopProductWrite>({
    resolver: zodResolver(shopProductWriteSchema),
    defaultValues: product ? {
      name: product.name, slug: product.slug, categoryId: product.categoryId, brand: product.brand, priceVnd: product.priceVnd,
      compareAtPriceVnd: product.compareAtPriceVnd, stockStatus: product.stockStatus, images: product.images,
      shortDescription: product.shortDescription, promoText: product.promoText, description: product.description,
      sortOrder: product.sortOrder, status: product.status,
    } : {
      name: '', slug: '', categoryId: categories[0]?.id || '', brand: '', priceVnd: null, compareAtPriceVnd: null, stockStatus: 'in_stock',
      images: [], shortDescription: '', promoText: '', description: '', sortOrder: 0, status: 'draft',
    },
  });
  const busy = save.isPending;
  const nameField = register('name');
  const submit = handleSubmit(async input => {
    try {
      await save.mutateAsync({ path: product ? `products/${product.id}` : 'products', method: product ? 'patch' : 'post', body: product ? { ...input, expectedRevision: product.revision } : input });
      toast.success('Đã lưu sản phẩm.'); onClose();
    } catch (error) { toast.error(shopError(error)); }
  });

  return <Box component="form" onSubmit={submit}><Stack spacing={3}>
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 2, alignItems: { sm: 'center' } }}>
      <CmsPageHeader title={product ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'} description="Ảnh, giá, mô tả và trạng thái hiển thị trên Gian hàng."
        navigation={<Button onClick={onClose} disabled={busy} startIcon={<ArrowLeft size={18} />} color="inherit" sx={{ mb: 1 }}>Quay lại danh sách</Button>} />
      <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</Button>
    </Stack>

    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}><Stack spacing={3}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>Thông tin chính</Typography>
      <TextField label="Tên sản phẩm" required {...nameField} onChange={event => {
        void nameField.onChange(event);
        if (!product && !dirtyFields.slug) setValue('slug', shopSlugFromName(getValues('name')));
      }} error={!!errors.name} helperText={errors.name?.message} disabled={busy} />
      <TextField label="Slug" required {...register('slug')} error={!!errors.slug} helperText={errors.slug?.message || 'Đường dẫn /gian-hang/slug. Tự tạo từ tên, có thể sửa.'} disabled={busy} />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller control={control} name="categoryId" render={({ field }) => <TextField {...field} select fullWidth label="Danh mục" required error={!!errors.categoryId} disabled={busy}>
          {categories.map(item => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}</TextField>} />
        <TextField label="Thương hiệu" fullWidth {...register('brand')} error={!!errors.brand} helperText={errors.brand?.message} disabled={busy} />
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller control={control} name="priceVnd" render={({ field }) => <TextField label="Giá bán" fullWidth value={showMoney(field.value)} onChange={event => field.onChange(parseMoney(event.target.value))}
          slotProps={{ input: { endAdornment: <InputAdornment position="end">₫</InputAdornment> }, htmlInput: { inputMode: 'numeric' } }}
          error={!!errors.priceVnd} helperText={errors.priceVnd?.message || 'Để trống sẽ hiện “Liên hệ”.'} disabled={busy} />} />
        <Controller control={control} name="compareAtPriceVnd" render={({ field }) => <TextField label="Giá gốc (gạch ngang)" fullWidth value={showMoney(field.value)} onChange={event => field.onChange(parseMoney(event.target.value))}
          slotProps={{ input: { endAdornment: <InputAdornment position="end">₫</InputAdornment> }, htmlInput: { inputMode: 'numeric' } }}
          error={!!errors.compareAtPriceVnd} helperText={errors.compareAtPriceVnd?.message || 'Không bắt buộc. Lớn hơn giá bán.'} disabled={busy} />} />
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller control={control} name="stockStatus" render={({ field }) => <TextField {...field} select fullWidth label="Tình trạng" disabled={busy}>
          <MenuItem value="in_stock">Còn hàng</MenuItem><MenuItem value="out_of_stock">Hết hàng</MenuItem></TextField>} />
        <Controller control={control} name="status" render={({ field }) => <TextField {...field} select fullWidth label="Trạng thái" disabled={busy}>
          <MenuItem value="draft">Nháp</MenuItem><MenuItem value="published">Đang hiển thị</MenuItem></TextField>} />
        <Controller control={control} name="sortOrder" render={({ field }) => <TextField label="Thứ tự trong danh mục" type="number" fullWidth value={field.value}
          onChange={event => field.onChange(Math.max(0, Number(event.target.value) || 0))} helperText="Số nhỏ hiển thị trước." disabled={busy} />} />
      </Stack>
    </Stack></Paper>

    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
      <Controller control={control} name="images" render={({ field }) => <Stack spacing={1}>
        <BuildingImageGalleryField label="Ảnh sản phẩm" emptyHint="Tải ảnh sản phẩm. Ảnh đầu tiên hiển thị trên thẻ sản phẩm." maxImages={SHOP_MAX_PRODUCT_IMAGES}
          images={field.value} disabled={busy} onChange={next => field.onChange(next)} />
        {errors.images && <Alert severity="error">{errors.images.message || 'Kiểm tra lại ảnh sản phẩm.'}</Alert>}
      </Stack>} />
    </Paper>

    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}><Stack spacing={3}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>Nội dung</Typography>
      <TextField label="Mô tả ngắn" multiline minRows={3} {...register('shortDescription')} error={!!errors.shortDescription}
        helperText={errors.shortDescription?.message || 'Hiện cạnh giá ở trang chi tiết và trong cửa sổ nhanh.'} disabled={busy} />
      <TextField label="Dòng ưu đãi nổi bật" multiline minRows={2} {...register('promoText')} error={!!errors.promoText}
        helperText={errors.promoText?.message || 'Mỗi dòng một ưu đãi, hiện chữ đỏ. Ví dụ: Miễn phí in logo doanh nghiệp.'} disabled={busy} />
      <Controller control={control} name="description" render={({ field }) => <RoomDescriptionEditor label="Mô tả sản phẩm (tab Mô tả)" {...field} disabled={busy} error={errors.description?.message} />} />
    </Stack></Paper>

    <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
      <Button onClick={onClose} disabled={busy} color="inherit">Hủy</Button>
      <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</Button>
    </Stack>
  </Stack></Box>;
}

export function ShopProductEditorPage({ productId }: { productId?: string }) {
  const navigate = useNavigate();
  const categories = useShopCategories(), product = useAdminShopProduct(productId);
  const onClose = () => navigate('/cms/shop');
  // Keep the first loaded revision; a refetch must not reset the editor mid-edit.
  const [loaded, setLoaded] = useState<ShopAdminProduct | undefined>();
  if (product.data && !loaded) setLoaded(product.data);
  if (categories.isError || (productId && product.isError)) return <Stack spacing={2}>
    <Button onClick={onClose} startIcon={<ArrowLeft size={18} />} sx={{ alignSelf: 'flex-start' }}>Quay lại danh sách</Button>
    <Alert severity="error" action={<Button onClick={() => { void categories.refetch(); if (productId) void product.refetch(); }}>Tải lại</Button>}>{product.isError ? shopError(product.error) : 'Không tải được danh mục.'}</Alert>
  </Stack>;
  if (categories.isPending || (productId && !loaded)) return <LoadingState />;
  if (!categories.data.length) return <Stack spacing={2}><Alert severity="info">Tạo danh mục trước khi thêm sản phẩm.</Alert><Button onClick={onClose} sx={{ alignSelf: 'flex-start' }}>Về danh sách</Button></Stack>;
  return <ProductForm key={productId || 'new'} product={loaded} categories={categories.data} onClose={onClose} />;
}
