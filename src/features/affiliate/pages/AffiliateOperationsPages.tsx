import { homeBannerKey, readHomeBanner } from '../../home/api/homeBanner';
import { useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Pencil, Settings2, Upload } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { affiliateSixMonthRatesSchema, ROOM_QUOTE_GROUPS, ROLE_SYSTEM_CODES, roomFeesSchema, roomQuotePageSchema, type AffiliateSixMonthRates } from '@tinyhouse/contracts';
import type { z } from 'zod';
import { CmsActionsCell, CmsFilterBar, CmsFilterField, CmsListCard, CmsPageHeader, CmsRowActions, CmsTable, CmsTablePagination } from '../../../components/cms';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { EmptyState } from '../../../components/ui/feedback/EmptyState';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { ApiClient } from '../../../services/apiClient';
import { toast } from '../../../lib/toast';
import type { AppIdentity } from '../../auth/identityStore';
import { getIdentityScope } from '../../auth/identityStore';
import { compressImageClientSide } from '../../../utils/imageCompressor';

const feeLabels = { electricRateVnd: 'Điện (đ/kWh)', waterRateVnd: 'Nước (đ/m³)', serviceFeeVnd: 'Dịch vụ (đ/tháng)' } as const;
type Fees = z.infer<typeof roomFeesSchema>;
const feeKeys = Object.keys(feeLabels) as (keyof Fees)[];
const vnd = (value: number | null) => value == null ? 'Chưa có' : `${value.toLocaleString('vi-VN')} đ`;

export function RoomQuotesPage({ currentUser }: { currentUser: AppIdentity }) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const params = new URLSearchParams({ page: String(page + 1), pageSize: String(pageSize), search: debouncedSearch });
  const cache = useQueryClient();
  const [edit, setEdit] = useState<{ id: string; fees: Fees } | null>(null);
  const [editRates, setEditRates] = useState(false);
  const isAdmin = ROLE_SYSTEM_CODES.some(code => code === currentUser?.roleCode);
  const canEdit = currentUser?.roleCode === 'building_manager' || isAdmin;
  const query = useQuery({ queryKey: ['room-quotes', getIdentityScope(currentUser), params.toString()],
    queryFn: async () => roomQuotePageSchema.parse(await ApiClient.get(`/v2/affiliate/room-quotes?${params}`, { bypassCache: true })) });
  const save = useMutation({ mutationFn: (value: NonNullable<typeof edit>) => ApiClient.put(`/v2/affiliate/room-quotes/${encodeURIComponent(value.id)}/fees`, roomFeesSchema.parse(value.fees)),
    onSuccess: () => { setEdit(null); void cache.invalidateQueries({ queryKey: ['room-quotes'] }); toast.success('Đã cập nhật chi phí.'); },
    onError: () => toast.error('Không lưu được chi phí. Kiểm tra lại số tiền.') });
  const rooms = query.data?.items ?? [];
  const hasFees = rooms.some(room => room.fees !== null);
  const canEditFees = canEdit && hasFees;
  const rateLines = (room: typeof rooms[number], months: number) => {
    const rates = room.quotes.filter(rate => rate.months === months);
    return rates.length ? <Stack spacing={0.75}>{rates.map(rate => <Box key={rate.group}>
      <Typography variant="caption" color="text.secondary">{rate.group}</Typography>
      <Typography variant="body2" sx={{ fontWeight: rate.percent === null ? 400 : 600 }}>
        {rate.percent === null ? 'Chưa có tỷ lệ' : `${rate.percent.toLocaleString('vi-VN')}% · ${vnd(rate.amountVnd)}`}
      </Typography>
    </Box>)}</Stack> : <Typography variant="body2" color="text.secondary">Chưa có tỷ lệ cho nhóm tài khoản này.</Typography>;
  };
  const feeLines = (room: typeof rooms[number]) => room.fees && <Stack spacing={0.5}>
    {feeKeys.map(key => <Typography key={key} variant="caption" color="text.secondary">{feeLabels[key]} · {vnd(room.fees![key])}</Typography>)}
  </Stack>;
  const editAction = (room: typeof rooms[number]) => <CmsRowActions actions={[{
    id: 'fees', label: 'Sửa chi phí', icon: <Pencil />, onClick: () => setEdit({ id: room.id, fees: room.fees! }),
  }]} />;
  return <Stack spacing={2}>
    <CmsPageHeader title="Hoa hồng theo phòng" description="Số tiền hiển thị ước tính theo một tháng tiền thuê niêm yết. Giao dịch tính theo tiền thuê thực thu."
      actions={isAdmin && <Button variant="outlined" startIcon={<Settings2 size={18} />} onClick={() => setEditRates(true)}>Tỷ lệ hợp đồng 6 tháng</Button>} />
    <CmsListCard>
      <CmsFilterBar sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <CmsFilterField label="Tìm mã tòa hoặc phòng" value={search} sx={{ maxWidth: { sm: 420 } }} onChange={e => { setSearch(e.target.value); setPage(0); }} />
      </CmsFilterBar>
      {query.isError ? <Alert severity="error" action={<Button onClick={() => void query.refetch()}>Thử lại</Button>}>Không tải được danh sách phòng.</Alert>
        : query.isPending ? <LoadingState label="Đang tải hoa hồng theo phòng…" minHeight={240} />
        : !rooms.length ? <EmptyState title="Không tìm thấy phòng" /> : <>
          <Box sx={{ display: { xs: 'none', xl: 'block' } }}>
            <CmsTable aria-label="Hoa hồng theo phòng" sx={{ tableLayout: 'fixed' }}>
              <TableHead><TableRow>
                <TableCell sx={{ width: '18%' }}>Tòa / Căn</TableCell><TableCell>HĐ 12 tháng</TableCell><TableCell>HĐ 6 tháng</TableCell>
                {hasFees && <TableCell sx={{ width: '23%' }}>Chi phí phòng</TableCell>}
                {canEditFees && <CmsActionsCell sx={{ width: 88 }}>Thao tác</CmsActionsCell>}
              </TableRow></TableHead>
              <TableBody>{rooms.map(room => <TableRow key={room.id} hover>
                <TableCell sx={{ overflowWrap: 'anywhere' }}><Typography variant="body2" sx={{ fontWeight: 700 }}>{room.buildingCode} · {room.roomCode}</Typography></TableCell>
                <TableCell>{rateLines(room, 12)}</TableCell><TableCell>{rateLines(room, 6)}</TableCell>
                {hasFees && <TableCell>{feeLines(room)}</TableCell>}
                {canEditFees && <CmsActionsCell>{room.fees && editAction(room)}</CmsActionsCell>}
              </TableRow>)}</TableBody>
            </CmsTable>
          </Box>
          <Stack divider={<Divider />} sx={{ display: { xs: 'flex', xl: 'none' } }}>
            {rooms.map(room => <Box key={room.id} sx={{ p: 2 }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>{room.buildingCode} · {room.roomCode}</Typography>
                {canEdit && room.fees && editAction(room)}
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                <Box><Typography variant="body2" sx={{ mb: 0.75 }}>HĐ 12 tháng</Typography>{rateLines(room, 12)}</Box>
                <Box><Typography variant="body2" sx={{ mb: 0.75 }}>HĐ 6 tháng</Typography>{rateLines(room, 6)}</Box>
              </Box>
              {room.fees && <Box sx={{ mt: 1.5 }}>{feeLines(room)}</Box>}
            </Box>)}
          </Stack>
        </>}
      {Boolean(query.data?.pagination.total) && <CmsTablePagination count={query.data!.pagination.total} page={page}
        rowsPerPage={pageSize} rowsPerPageOptions={[10, 20, 50]} onPageChange={(_, value) => setPage(value)}
        onRowsPerPageChange={event => { setPageSize(Number(event.target.value)); setPage(0); }} />}
    </CmsListCard>
    {editRates && <SixMonthRatesDialog identityScope={getIdentityScope(currentUser)} onClose={() => setEditRates(false)} />}
    {edit && <Dialog open onClose={() => !save.isPending && setEdit(null)}>
      <DialogTitle>Chi phí phòng</DialogTitle><DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        {feeKeys.map(key => <TextField key={key} size="small" type="number" label={feeLabels[key]} value={edit.fees[key] ?? ''}
          onChange={e => setEdit({ ...edit, fees: { ...edit.fees, [key]: e.target.value === '' ? null : Number(e.target.value) } })} />)}
      </Stack></DialogContent><DialogActions><Button onClick={() => setEdit(null)} disabled={save.isPending}>Hủy</Button>
        <Button variant="contained" onClick={() => save.mutate(edit)} disabled={save.isPending}>Lưu</Button></DialogActions>
    </Dialog>}
  </Stack>;
}

function SixMonthRatesDialog({ identityScope, onClose }: { identityScope: string | null; onClose: () => void }) {
  const cache = useQueryClient();
  const key = ['affiliate-six-month-rates', identityScope];
  const [draft, setDraft] = useState<AffiliateSixMonthRates | null>(null);
  const rates = useQuery({ queryKey: key, queryFn: async () => affiliateSixMonthRatesSchema.parse(
    await ApiClient.get('/v2/affiliate/six-month-rates', { bypassCache: true })) });
  const values = draft ?? rates.data;
  const validated = affiliateSixMonthRatesSchema.safeParse(values);
  const save = useMutation({ mutationFn: (data: AffiliateSixMonthRates) => ApiClient.put('/v2/affiliate/six-month-rates', data),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: key });
      void cache.invalidateQueries({ queryKey: ['room-quotes'] });
      void cache.invalidateQueries({ queryKey: ['commission-ledger'] });
      toast.success('Đã lưu tỷ lệ hợp đồng 6 tháng.'); onClose();
    }, onError: () => toast.error('Không lưu được tỷ lệ hoa hồng.') });
  return <Dialog open fullWidth maxWidth="xs" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>Tỷ lệ hợp đồng 6 tháng</DialogTitle>
    <DialogContent dividers><Stack spacing={2}>
      {rates.isPending && <Typography>Đang tải tỷ lệ…</Typography>}
      {rates.isError && <Alert severity="error">Không tải được tỷ lệ hoa hồng.</Alert>}
      {values && (Object.keys(values) as (keyof AffiliateSixMonthRates)[]).map(code => <TextField key={code} type="number" size="small"
        label={`${ROOM_QUOTE_GROUPS[code].label} (%)`} value={values[code] ?? ''} slotProps={{ htmlInput: { min: 0, max: 100, step: 'any' } }}
        sx={{ '& .MuiInputBase-root': { minHeight: 44 } }} onChange={event => setDraft({ ...values, [code]: event.target.value === '' ? null : Number(event.target.value) })} />)}
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Hủy</Button>
      <Button variant="contained" disabled={!validated.success || save.isPending} onClick={() => { if (validated.success) save.mutate(validated.data); }}>Lưu</Button>
    </DialogActions>
  </Dialog>;
}

export function HomeBannerPage() {
  const cache = useQueryClient();
  const query = useQuery({ queryKey: homeBannerKey, queryFn: readHomeBanner });
  const save = useMutation({ mutationFn: async (file: File | null) => {
    let image = null;
    if (file) {
      const { base64 } = await compressImageClientSide(file, { maxDimension: 1920, quality: 0.85 });
      const result = await ApiClient.post('/v2/upload', { image: base64, fileName: file.name }) as { url: string };
      image = result.url;
    }
    return ApiClient.put('/v2/home-banner', { image });
  }, onSuccess: () => { void cache.invalidateQueries({ queryKey: homeBannerKey }); toast.success('Đã lưu banner.'); },
  onError: () => toast.error('Không lưu được banner.') });
  return <Stack spacing={2}>
    <CmsPageHeader title="Banner Trang chủ" description="Cập nhật ảnh đầu Trang chủ." actions={<>
    <Button component="label" variant="contained" startIcon={<Upload size={18} />} disabled={save.isPending || query.isPending || query.isError}>Đổi ảnh banner
      <input hidden type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) save.mutate(file); e.target.value = ''; }} />
    </Button>
    {query.data?.image && <Button variant="outlined" disabled={save.isPending} onClick={() => save.mutate(null)}>Dùng ảnh mặc định</Button>}
    </>} />
    <CmsListCard sx={{ p: { xs: 2, sm: 3 } }}>
      {query.isPending ? <LoadingState label="Đang tải banner…" /> : query.isError ? <Alert severity="error" action={<Button onClick={() => void query.refetch()}>Thử lại</Button>}>Không tải được banner.</Alert>
        : <Box component="img" src={query.data?.image || '/images/home-hero-bedroom.png'} alt="Banner Trang chủ" sx={{ display: 'block', width: '100%', maxHeight: 440, objectFit: 'contain', borderRadius: 1.5 }} />}
    </CmsListCard>
  </Stack>;
}
