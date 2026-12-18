import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, Tab, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography } from '@mui/material';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { shopCategoryWriteSchema, type ShopAdminProduct, type ShopCategory, type ShopCategoryWrite } from '@tinyhouse/contracts';
import { CmsActionsCell, CmsBadge as Chip, CmsFilterBar, CmsFilterField, CmsListCard, CmsPageHeader, CmsRowActions, CmsTable as Table, CmsTablePagination as TablePagination } from '../../components/cms';
import { Controller, useForm, zodResolver } from '../../app/forms';
import { ConfirmDialog } from '../../components/ui/dialogs/ConfirmDialog';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { toast } from '../../lib/toast';
import { shopError, useShopCategories, useShopProducts, useShopWrite } from './shop.api';
import { formatVnd, shopPaths, shopSlugFromName, stockLabel } from './shopPresentation';
import { ShopSettingsPanel } from './ShopSettingsPanel';

function CategoryEditor({ category, nextOrder, onClose }: { category?: ShopCategory; nextOrder: number; onClose: () => void }) {
  const save = useShopWrite();
  const { register, control, handleSubmit, setValue, getValues, formState: { errors, dirtyFields } } = useForm<ShopCategoryWrite>({
    resolver: zodResolver(shopCategoryWriteSchema),
    defaultValues: { name: category?.name || '', slug: category?.slug || '', sortOrder: category?.sortOrder ?? nextOrder },
  });
  const nameField = register('name');
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <Box component="form" onSubmit={handleSubmit(async body => {
      try { await save.mutateAsync({ path: category ? `categories/${category.id}` : 'categories', method: category ? 'patch' : 'post', body }); toast.success('Đã lưu danh mục.'); onClose(); }
      catch (error) { toast.error(shopError(error)); }
    })}>
      <DialogTitle>{category ? 'Sửa danh mục' : 'Thêm danh mục'}</DialogTitle>
      <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
        <TextField label="Tên danh mục" required {...nameField} onChange={event => {
          void nameField.onChange(event);
          if (!category && !dirtyFields.slug) setValue('slug', shopSlugFromName(getValues('name')));
        }} error={!!errors.name} helperText={errors.name?.message} disabled={save.isPending} />
        <TextField label="Slug" required {...register('slug')} error={!!errors.slug} helperText={errors.slug?.message || 'Dùng trong đường dẫn /gian-hang?danh-muc=slug'} disabled={save.isPending} />
        <Controller control={control} name="sortOrder" render={({ field }) => <TextField label="Thứ tự hiển thị" type="number" value={field.value}
          onChange={event => field.onChange(Number(event.target.value) || 0)} error={!!errors.sortOrder} helperText={errors.sortOrder?.message || 'Số nhỏ hiển thị trước.'} disabled={save.isPending} />} />
      </Stack></DialogContent>
      <DialogActions sx={{ p: 2 }}><Button onClick={onClose} disabled={save.isPending}>Hủy</Button><Button type="submit" variant="contained" disabled={save.isPending}>Lưu danh mục</Button></DialogActions>
    </Box>
  </Dialog>;
}

export function ShopAdminPage({ canManage }: { canManage: boolean }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'products' | 'categories' | 'settings'>('products');
  const [page, setPage] = useState(0), [search, setSearch] = useState('');
  const [category, setCategory] = useState(''), [status, setStatus] = useState<'' | 'draft' | 'published'>('');
  const [categoryEditor, setCategoryEditor] = useState<ShopCategory | 'new' | null>(null);
  const [deleting, setDeleting] = useState<{ path: string; name: string; revision?: number } | null>(null);
  const categories = useShopCategories();
  const products = useShopProducts({ page: page + 1, pageSize: 10, search: useDebouncedValue(search, 300), category, status });
  const save = useShopWrite();
  const rows = (products.data?.items || []) as ShopAdminProduct[];
  const nextOrder = Math.max(0, ...(categories.data || []).map(item => item.sortOrder + 1));

  return <Stack spacing={3}>
    <CmsPageHeader title="Gian hàng" description="Đăng sản phẩm theo danh mục. Khách bấm Đặt hàng sẽ được chuyển sang Zalo, website không bán hàng trực tiếp."
      actions={tab === 'settings' ? undefined : <Button variant="contained" startIcon={<Plus size={18} />}
        disabled={tab === 'products' && (!categories.data?.length || categories.isError)}
        onClick={() => tab === 'products' ? navigate('/cms/shop/new') : setCategoryEditor('new')}>{tab === 'products' ? 'Thêm sản phẩm' : 'Thêm danh mục'}</Button>} />
    <Tabs value={tab} onChange={(_, value) => setTab(value)}>
      <Tab value="products" label="Sản phẩm" />
      {canManage && <Tab value="categories" label="Danh mục" />}
      {canManage && <Tab value="settings" label="Cài đặt gian hàng" />}
    </Tabs>
    {tab === 'settings' ? <ShopSettingsPanel /> : <>
      {(categories.isError || products.isError) && <Alert severity="error" action={<Button onClick={() => { void categories.refetch(); void products.refetch(); }}>Tải lại</Button>}>Không tải được dữ liệu Gian hàng.</Alert>}
      {tab === 'products' && categories.data && !categories.data.length && <Alert severity="info">{canManage ? 'Tạo danh mục ở tab Danh mục trước khi thêm sản phẩm.' : 'Chưa có danh mục. Nhờ quản trị viên tạo danh mục trước.'}</Alert>}
      <CmsListCard variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {tab === 'products' ? <>
          <CmsFilterBar>
            <CmsFilterField label="Tìm sản phẩm" value={search} sx={{ minWidth: 0, gridColumn: { sm: '1 / -1', lg: 'auto' } }} onChange={event => { setSearch(event.target.value); setPage(0); }} />
            <CmsFilterField select label="Danh mục" value={category} sx={{ minWidth: 0 }} onChange={event => { setCategory(event.target.value); setPage(0); }} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
              <MenuItem value="">Tất cả danh mục</MenuItem>{categories.data?.map(item => <MenuItem key={item.id} value={item.slug}>{item.name}</MenuItem>)}
            </CmsFilterField>
            <CmsFilterField select label="Trạng thái" value={status} sx={{ minWidth: 0 }} onChange={event => { setStatus(event.target.value as typeof status); setPage(0); }} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}>
              <MenuItem value="">Tất cả trạng thái</MenuItem><MenuItem value="draft">Nháp</MenuItem><MenuItem value="published">Đang hiển thị</MenuItem>
            </CmsFilterField>
          </CmsFilterBar>
          {products.isPending ? <LoadingState /> : <TableContainer><Table sx={{ minWidth: 820 }}>
            <TableHead><TableRow>{['Sản phẩm', 'Danh mục', 'Giá bán', 'Tình trạng', 'Trạng thái', 'Thao tác'].map(label =>
              <TableCell key={label} align={label === 'Thao tác' ? 'right' : 'left'} sx={label === 'Thao tác' ? { width: '1%', whiteSpace: 'nowrap' } : undefined}>{label}</TableCell>)}</TableRow></TableHead>
            <TableBody>{rows.map(product => <TableRow key={product.id}>
              <TableCell><Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Box component="img" src={product.images[0]} alt="" sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 1.5, flexShrink: 0 }} />
                <Box><Typography variant="body2" sx={{ fontWeight: 700, maxWidth: 340 }}>{product.name}</Typography><Typography variant="caption" color="text.secondary">/{product.slug}</Typography></Box>
              </Stack></TableCell>
              <TableCell>{product.category.name}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatVnd(product.priceVnd)}</TableCell>
              <TableCell><Chip size="small" color={product.stockStatus === 'in_stock' ? 'success' : 'warning'} label={stockLabel(product.stockStatus)} /></TableCell>
              <TableCell><Chip size="small" color={product.status === 'published' ? 'success' : 'secondary'} label={product.status === 'published' ? 'Đang hiển thị' : 'Nháp'} /></TableCell>
              <CmsActionsCell><CmsRowActions actions={[
                { id: 'open', label: `Mở ${product.name}`, icon: <ExternalLink size={18} />, href: shopPaths.product(product.slug), external: true, hidden: product.status !== 'published' },
                { id: 'edit', label: `Sửa ${product.name}`, icon: <Pencil size={18} />, onClick: () => navigate(`/cms/shop/${encodeURIComponent(product.id)}/edit`) },
                { id: 'delete', hidden: !canManage, label: `Xóa ${product.name}`, icon: <Trash2 size={18} />, danger: true, onClick: () => setDeleting({ path: `products/${product.id}`, name: product.name, revision: product.revision }) },
              ]} /></CmsActionsCell>
            </TableRow>)}</TableBody>
          </Table></TableContainer>}
          {!products.isPending && !rows.length && <Typography sx={{ p: 3, textAlign: 'center' }}>Chưa có sản phẩm phù hợp.</Typography>}
          <TablePagination component="div" count={products.data?.pagination.total || 0} page={page} rowsPerPage={10} rowsPerPageOptions={[10]}
            onPageChange={(_, next) => setPage(next)} labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`} />
        </> : <TableContainer><Table>
          <TableHead><TableRow><TableCell>Danh mục</TableCell><TableCell>Slug</TableCell><TableCell>Thứ tự</TableCell><TableCell>Số sản phẩm</TableCell><CmsActionsCell>Thao tác</CmsActionsCell></TableRow></TableHead>
          <TableBody>{categories.data?.map(item => <TableRow key={item.id}>
            <TableCell>{item.name}</TableCell><TableCell>{item.slug}</TableCell><TableCell>{item.sortOrder}</TableCell><TableCell>{item.productCount}</TableCell>
            <CmsActionsCell><CmsRowActions actions={[
              { id: 'edit', label: `Sửa ${item.name}`, icon: <Pencil size={18} />, onClick: () => setCategoryEditor(item) },
              { id: 'delete', label: `Xóa ${item.name}`, icon: <Trash2 size={18} />, danger: true, disabled: item.productCount > 0, onClick: () => setDeleting({ path: `categories/${item.id}`, name: item.name }) },
            ]} /></CmsActionsCell>
          </TableRow>)}</TableBody>
        </Table>
        {!categories.isPending && !categories.data?.length && <Typography sx={{ p: 3, textAlign: 'center' }}>Chưa có danh mục.</Typography>}
        <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>Chuyển sản phẩm sang danh mục khác trước khi xóa danh mục còn sản phẩm.</Typography>
        </TableContainer>}
      </CmsListCard>
    </>}
    {categoryEditor && <CategoryEditor category={categoryEditor === 'new' ? undefined : categoryEditor} nextOrder={nextOrder} onClose={() => setCategoryEditor(null)} />}
    <ConfirmDialog open={!!deleting} title="Xóa nội dung?" description={deleting?.name} confirmLabel="Xóa" danger loading={save.isPending} onClose={() => setDeleting(null)} onConfirm={async () => {
      if (!deleting) return;
      try { await save.mutateAsync({ path: deleting.path, method: 'delete', body: deleting.revision === undefined ? undefined : { expectedRevision: deleting.revision } }); setDeleting(null); toast.success('Đã xóa.'); }
      catch (error) { toast.error(shopError(error)); }
    }} />
  </Stack>;
}
