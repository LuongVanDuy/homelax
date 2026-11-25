import { homeBannerKey, readHomeBanner } from '../../home/api/homeBanner';
import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { affiliateSixMonthRatesSchema, b2cTeamPageSchema, ROOM_QUOTE_GROUPS, ROLE_SYSTEM_CODES, roomFeesSchema, roomQuotePageSchema, type AffiliateSixMonthRates } from '@tinyhouse/contracts';
import type { z } from 'zod';
import { CmsFilterField, CmsPageHeader } from '../../../components/cms';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { ApiClient } from '../../../services/apiClient';
import { toast } from '../../../lib/toast';
import type { AppIdentity } from '../../auth/identityStore';
import { getIdentityScope } from '../../auth/identityStore';
import { compressImageClientSide } from '../../../utils/imageCompressor';

function usePage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  return { page, setPage, search, setSearch, params: new URLSearchParams({ page: String(page), pageSize: '20', search }) };
}

function PageControls({ page, pages, go }: { page: number; pages: number; go: (page: number) => void }) {
  return <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
    <Button onClick={() => go(page - 1)} disabled={page <= 1}>Trang trước</Button>
    <Typography>{page} / {Math.max(pages, 1)}</Typography>
    <Button onClick={() => go(page + 1)} disabled={page >= pages}>Trang sau</Button>
  </Stack>;
}

const feeLabels = { electricRateVnd: 'Điện (đ/kWh)', waterRateVnd: 'Nước (đ/m³)', serviceFeeVnd: 'Dịch vụ (đ/tháng)' } as const;
type Fees = z.infer<typeof roomFeesSchema>;
const feeKeys = Object.keys(feeLabels) as (keyof Fees)[];
const vnd = (value: number | null) => value == null ? 'Chưa có' : `${value.toLocaleString('vi-VN')} đ`;

export function RoomQuotesPage({ currentUser }: { currentUser: AppIdentity }) {
  const state = usePage();
  const cache = useQueryClient();
  const [edit, setEdit] = useState<{ id: string; fees: Fees } | null>(null);
  const [editRates, setEditRates] = useState(false);
  const isAdmin = ROLE_SYSTEM_CODES.some(code => code === currentUser?.roleCode);
  const canEdit = currentUser?.roleCode === 'building_manager' || isAdmin;
  const query = useQuery({ queryKey: ['room-quotes', getIdentityScope(currentUser), state.params.toString()],
    queryFn: async () => roomQuotePageSchema.parse(await ApiClient.get(`/v2/affiliate/room-quotes?${state.params}`, { bypassCache: true })) });
  const save = useMutation({ mutationFn: (value: NonNullable<typeof edit>) => ApiClient.put(`/v2/affiliate/room-quotes/${encodeURIComponent(value.id)}/fees`, roomFeesSchema.parse(value.fees)),
    onSuccess: () => { setEdit(null); void cache.invalidateQueries({ queryKey: ['room-quotes'] }); toast.success('Đã cập nhật chi phí.'); },
    onError: () => toast.error('Không lưu được chi phí. Kiểm tra lại số tiền.') });
  return <Stack spacing={2}>
    <CmsPageHeader title="Hoa hồng theo phòng" description="Số tiền hiển thị ước tính theo một tháng tiền thuê niêm yết. Giao dịch tính theo tiền thuê thực thu."
      actions={isAdmin && <Button variant="outlined" onClick={() => setEditRates(true)}>Tỷ lệ hợp đồng 6 tháng</Button>} />
    <CmsFilterField label="Tìm mã tòa hoặc phòng" value={state.search} onChange={e => { state.setSearch(e.target.value); state.setPage(1); }} />
    {query.isError && <Alert severity="error">Không tải được danh sách phòng.</Alert>}
    {query.isPending && <Typography>Đang tải phòng…</Typography>}
    {query.data?.items.length === 0 && <Typography>Không tìm thấy phòng.</Typography>}
    {query.data?.items.map(room => <Paper key={room.id} variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1">{room.buildingCode} · {room.roomCode}</Typography>
      {room.quotes.length === 0 && <Typography>Chưa có tỷ lệ hoa hồng cho vai trò này.</Typography>}
      {room.quotes.map(rate => <Typography key={`${rate.group}-${rate.months}`} variant="body2">
        {rate.group} · HĐ {rate.months} tháng · {rate.percent === null ? 'Chưa có tỷ lệ' : `${rate.percent.toLocaleString('vi-VN')}% · ${vnd(rate.amountVnd)}`}
      </Typography>)}
      {room.fees && <Typography variant="body2" color="text.secondary">{feeKeys.map(key => `${feeLabels[key]} ${vnd(room.fees![key])}`).join(' · ')}</Typography>}
      {canEdit && room.fees && <Button onClick={() => setEdit({ id: room.id, fees: room.fees! })}>Sửa chi phí</Button>}
    </Paper>)}
    <PageControls page={state.page} pages={query.data?.pagination.totalPages ?? 0} go={state.setPage} />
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

export function B2CTeamPage({ currentUser }: { currentUser: AppIdentity }) {
  const state = usePage();
  const cache = useQueryClient();
  const [changeStatus, setChangeStatus] = useState<{ id: string; name: string; status: 'Đã khóa' | 'Hoạt động' } | null>(null);
  const canAssign = currentUser?.roleCode !== 'b2c_admin';
  const scope = getIdentityScope(currentUser);
  const team = useQuery({ queryKey: ['b2c-team', scope, state.params.toString()],
    queryFn: async () => b2cTeamPageSchema.parse(await ApiClient.get(`/v2/b2c/team?${state.params}`, { bypassCache: true })) });
  const managers = useQuery({ queryKey: ['b2c-managers', scope], enabled: canAssign,
    queryFn: async () => await ApiClient.get('/v2/b2c/managers', { bypassCache: true }) as { id: string; name: string }[] });
  const save = useMutation({ mutationFn: ({ id, ...data }: { id: string; managerId?: string | null; status?: string }) => ApiClient.patch(`/v2/b2c/team/${encodeURIComponent(id)}`, data),
    onSuccess: () => { setChangeStatus(null); void cache.invalidateQueries({ queryKey: ['b2c-team'] }); void cache.invalidateQueries({ queryKey: ['b2c-managers'] }); toast.success('Đã cập nhật tài khoản.'); },
    onError: () => toast.error('Không cập nhật được tài khoản.') });
  return <Stack spacing={2}>
    <CmsPageHeader title="Đội ngũ B2C và affiliate" description="Phân công và cập nhật trạng thái tài khoản." />
    <CmsFilterField label="Tìm tên tài khoản" value={state.search} onChange={e => { state.setSearch(e.target.value); state.setPage(1); }} />
    {(team.isError || managers.isError) && <Alert severity="error">Không tải được dữ liệu tài khoản.</Alert>}
    {team.isPending && <Typography>Đang tải tài khoản…</Typography>}
    {team.data?.items.length === 0 && <Typography>Không có tài khoản trong phạm vi quản lý.</Typography>}
    {team.data?.items.map(member => <Paper key={member.id} variant="outlined" sx={{ p: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
        <Typography sx={{ flex: 1 }}>{member.name} · {member.role} · {member.status}</Typography>
        {canAssign && member.roleCode !== 'b2c_admin' && managers.data && <CmsFilterField select sx={{ minWidth: 185 }} label="Người phụ trách"
          value={member.managerId ?? ''} disabled={save.isPending} onChange={e => save.mutate({ id: member.id, managerId: e.target.value || null })}>
          <MenuItem value="">Chưa phân công</MenuItem>
          {member.managerId && !managers.data.some(manager => manager.id === member.managerId) && <MenuItem value={member.managerId} disabled>Người phụ trách không hoạt động</MenuItem>}
          {managers.data.map(manager => <MenuItem key={manager.id} value={manager.id}>{manager.name}</MenuItem>)}
        </CmsFilterField>}
        <Button disabled={save.isPending} onClick={() => {
          const status = ['hoạt động', 'active', 'approved', 'enabled'].includes(member.status.toLowerCase()) ? 'Đã khóa' : 'Hoạt động';
          setChangeStatus({ id: member.id, name: member.name, status });
        }}>Đổi trạng thái</Button>
      </Stack>
    </Paper>)}
    <PageControls page={state.page} pages={team.data?.pagination.totalPages ?? 0} go={state.setPage} />
    <ConfirmDialog open={!!changeStatus} title={changeStatus?.status === 'Đã khóa' ? 'Khóa tài khoản?' : 'Kích hoạt tài khoản?'}
      description={changeStatus?.name} danger={changeStatus?.status === 'Đã khóa'} loading={save.isPending}
      onClose={() => setChangeStatus(null)} onConfirm={() => {
        if (changeStatus) save.mutate({ id: changeStatus.id, status: changeStatus.status });
      }} />
  </Stack>;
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
  return <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
    <CmsPageHeader title="Banner Trang chủ" description="Cập nhật ảnh đầu Trang chủ." />
    <img src={query.data?.image || '/images/home-hero-bedroom.png'} alt="Banner Trang chủ" style={{ maxWidth: '100%', maxHeight: 360 }} />
    <Button component="label" variant="contained" disabled={save.isPending}>Đổi ảnh banner
      <input hidden type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) save.mutate(file); e.target.value = ''; }} />
    </Button>
    {query.data?.image && <Button disabled={save.isPending} onClick={() => save.mutate(null)}>Dùng ảnh mặc định</Button>}
  </Stack>;
}
