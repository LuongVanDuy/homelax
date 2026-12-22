import { useSessionState } from '../../../hooks/useSessionState';
import { CmsFilterField, CmsActionsCell, CmsRowActions, CmsPageHeader, CmsListCard, CmsFilterBar, CmsTable as Table, CmsTablePagination as TablePagination } from '../../../components/cms';
import { useCmsPageBounds } from '../../cms/useCmsPageBounds';

import { useState } from 'react';
import { Autocomplete, Avatar, Box, Button, Divider, InputAdornment, LinearProgress, MenuItem, Stack, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Archive, ArchiveRestore, DoorOpen, ExternalLink, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { routeHref } from '../../../app/router/routePaths';
import type { AppIdentity } from '../../auth/identityStore';
import type { RoomType } from '@tinyhouse/contracts';
import { useNavigate, useSearchParams } from 'react-router';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { EmptyState } from '../../../components/ui/feedback/EmptyState';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { toast } from '../../../lib/toast';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { updateAutocompleteSearch, useStableAutocompleteOptions } from '../../../hooks/useStableAutocompleteOptions';
import { useBuildingsPageQuery } from '../../buildings/api';
import { useArchiveRoomMutation, useDeleteRoomMutation, useRestoreRoomMutation, useRoomsPageQuery, useRoomStatsQuery } from '../api';
import { formatMoney, roomErrorMessage } from '../roomPresentation';
import { UnitStatusChips, UnitStatusLegend } from '../components/UnitStatusChips';
import { RoomDetailsDialog } from '../components/RoomDetailsDialog';

type Action = {
  room: RoomType;
  kind: 'archive' | 'restore' | 'delete';
};

export function RoomsPage({ currentUser }: { currentUser: AppIdentity }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBuilding = searchParams.get('building') || '';
  const archiveMutation = useArchiveRoomMutation();
  const restoreMutation = useRestoreRoomMutation();
  const deleteMutation = useDeleteRoomMutation();

  // List filters survive switching CMS screens within the tab (Feedback 3). A ?building= link still wins.
  const [statusFilter, setStatusFilter] = useSessionState<'' | 'active' | 'archived'>('rooms:status', 'active');
  const [search, setSearch] = useSessionState('rooms:search', '');
  const [storedBuilding, setBuildingCode] = useSessionState('rooms:building', '');
  const [storedBuildingSearch, setBuildingSearch] = useSessionState('rooms:building-search', '');
  const buildingCode = initialBuilding || storedBuilding;
  const buildingSearch = initialBuilding && !storedBuildingSearch ? initialBuilding : storedBuildingSearch;
  const [storedAvailability, setAvailability] = useSessionState('rooms:availability', '');
  const linkedAvailability = searchParams.get('availability') || '';
  const availability = linkedAvailability || storedAvailability;
  const [page, setPage] = useSessionState('rooms:page', 0);
  const [rowsPerPage, setRowsPerPage] = useSessionState('rooms:rows', 10);
  
  const [details, setDetails] = useState<RoomType | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);
  const debouncedBuildingSearch = useDebouncedValue(buildingSearch, 300);
  const roomsQuery = useRoomsPageQuery({
    scope: 'cms',
    page: page + 1,
    pageSize: rowsPerPage,
    search: debouncedSearch,
    lifecycleStatus: statusFilter,
    building: buildingCode,
    availability: availability as '' | 'available' | 'full' | 'empty',
    sort: 'updatedAt',
    order: 'desc',
  });
  const statsQuery = useRoomStatsQuery();
  const buildingsQuery = useBuildingsPageQuery({
    scope: 'cms',
    page: 1,
    pageSize: 30,
    search: debouncedBuildingSearch,
    status: 'active',
    sort: 'name',
    order: 'asc',
  });
  const rooms = roomsQuery.data?.items || [];
  const buildingAutocomplete = useStableAutocompleteOptions(
    buildingsQuery.data?.items || [],
    buildingCode ? [buildingCode] : [],
    (building) => building.code,
  );
  const buildingOptions = buildingAutocomplete.options;
  const totalRooms = roomsQuery.data?.pagination.total || 0;
  const { correcting, canShowPagination } = useCmsPageBounds(page, rowsPerPage, roomsQuery, setPage);
  const hasFilters = Boolean(search.trim() || buildingCode || availability || statusFilter !== 'active');
  const resetFilters = () => {
    setSearch('');
    setStatusFilter('active');
    setBuildingCode('');
    setBuildingSearch('');
    setAvailability('');
    setPage(0);
    setSearchParams(current => {
      const next = new URLSearchParams(current);
      next.delete('building');
      next.delete('availability');
      return next;
    }, { replace: true });
  };
  const stats = statsQuery.data;

  const hardDelete = ['admin', 'marketing_lead'].includes(
    String(currentUser?.roleCode || '').toLowerCase(),
  );
  const busy =
    archiveMutation.isPending ||
    restoreMutation.isPending ||
    deleteMutation.isPending;

  const activeCount = stats?.activeTypes || 0;
  const archivedCount = stats?.archivedTypes || 0;
  const visible = rooms;

  const openEditor = (room: RoomType) => navigate(`/cms/rooms/${encodeURIComponent(room.id)}/edit`);

  const performAction = async () => {
    if (!action) return;
    try {
      if (action.kind === 'archive') {
        await archiveMutation.mutateAsync(action.room.id);
        toast.success('Đã lưu trữ phòng.');
      } else if (action.kind === 'restore') {
        await restoreMutation.mutateAsync(action.room.id);
        toast.success('Đã khôi phục phòng.');
      } else {
        await deleteMutation.mutateAsync(action.room.id);
        toast.success('Đã xóa phòng.');
      }
      setAction(null);
    } catch (error) {
      toast.error(roomErrorMessage(error));
    }
  };

  const renderActions = (room: RoomType) => <CmsRowActions disabled={busy} actions={[
 {id:'edit',label:'Chỉnh sửa',icon:<Pencil />,onClick:()=>navigate('/cms/rooms/'+encodeURIComponent(room.id)+'/edit')},
 {id:'public',label:'Xem trên website',icon:<ExternalLink />,href:routeHref.room(room.slug || room.id),external:true,hidden:room.lifecycleStatus==='archived'},
 {id:'view',label:'Xem nhanh',icon:<Eye />,onClick:()=>setDetails(room)},
 {id:'archive',label:room.lifecycleStatus==='archived'?'Khôi phục':'Lưu trữ',icon:room.lifecycleStatus==='archived'?<ArchiveRestore />:<Archive />,onClick:()=>setAction({room,kind:room.lifecycleStatus==='archived'?'restore':'archive'})},
 {id:'delete',label:'Xóa vĩnh viễn',icon:<Trash2 />,danger:true,hidden:!hardDelete,onClick:()=>setAction({room,kind:'delete'})},
]} />;

  return <Stack spacing={3}>
    <CmsPageHeader title="Phòng & căn" description="Mỗi dòng là một phòng của tòa, bên trong có các mã căn cụ thể." actions={<><Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate('/cms/rooms/new')}>
        Thêm phòng
      </Button></>} />

    {roomsQuery.isError && <ErrorState title="Không tải được phòng" description="Vui lòng kiểm tra kết nối và thử lại." action={<Button onClick={() => { void roomsQuery.refetch(); void statsQuery.refetch(); }}>Thử lại</Button>} />}

    <CmsListCard variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
      <Box sx={{ height: 3 }}>{roomsQuery.isFetching && <LinearProgress sx={{ height: 3 }} />}</Box>
      <CmsFilterBar>
        <CmsFilterField label="Tìm phòng hoặc mã căn" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment> } }} />
        <Autocomplete
          options={buildingOptions}
          value={buildingOptions.find((building) => building.code === buildingCode || building.id === buildingCode) || null}
          onChange={(_, building) => {
            buildingAutocomplete.rememberOption(building);
            const nextBuilding = building?.code || '';
            setBuildingCode(nextBuilding);
            const nextParams = new URLSearchParams(searchParams);
            if (nextBuilding) nextParams.set('building', nextBuilding);
            else nextParams.delete('building');
            setSearchParams(nextParams, { replace: true });
            setPage(0);
          }}
          onInputChange={(_, value, reason) => {
            updateAutocompleteSearch(setBuildingSearch, value, reason);
          }}
          loading={buildingsQuery.isFetching}
          getOptionLabel={(building) => `${building.code} · ${building.name}`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          noOptionsText="Không tìm thấy tòa nhà"
          renderInput={(params) => <CmsFilterField {...params} label="Tòa nhà" placeholder="Tất cả tòa nhà" />}
          sx={{ '& .MuiInputBase-root': { minHeight: 44 } }}
        />
        <CmsFilterField select label="Trạng thái" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as '' | 'active' | 'archived'); setPage(0); }}>
          <MenuItem value="">Tất cả</MenuItem>
          <MenuItem value="active">Đang hoạt động ({activeCount})</MenuItem>
          <MenuItem value="archived">Lưu trữ ({archivedCount})</MenuItem>
        </CmsFilterField>
        <CmsFilterField select label="Căn trống" value={availability} onChange={(event) => {
          setAvailability(event.target.value);
          setPage(0);
          if (linkedAvailability) setSearchParams(current => {
            const next = new URLSearchParams(current);
            next.delete('availability');
            return next;
          }, { replace: true });
        }}>
          <MenuItem value="">Tất cả</MenuItem>
          <MenuItem value="available">Còn căn trống</MenuItem>
          <MenuItem value="full">Hết căn trống</MenuItem>
          <MenuItem value="empty">Chưa có căn</MenuItem>
        </CmsFilterField>
      </CmsFilterBar>
      <UnitStatusLegend />

      {roomsQuery.isPending || correcting ? <LoadingState label="Đang tải phòng…" minHeight={280} /> :
        !roomsQuery.data ? null : !visible.length ? <EmptyState icon={<DoorOpen size={34} />}
          title={hasFilters ? 'Không có phòng phù hợp' : 'Chưa có phòng đang hoạt động'}
          description={hasFilters ? 'Thử thay đổi từ khóa hoặc bộ lọc.' : 'Thêm phòng hoặc chọn trạng thái Lưu trữ để tìm phòng đã lưu trữ.'}
          action={hasFilters ? <Button onClick={resetFilters}>Xóa bộ lọc</Button> : <Button onClick={() => navigate('/cms/rooms/new')}>Thêm phòng</Button>} /> :
          <>
            <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
              <Table>
                <TableHead><TableRow>
                  <TableCell>Phòng</TableCell>
                  <TableCell>Tòa nhà</TableCell>
                  <TableCell>Giá / tháng</TableCell>
                  <TableCell sx={{ width: '34%' }}>Căn</TableCell>
                  <CmsActionsCell>Thao tác</CmsActionsCell>
                </TableRow></TableHead>
                <TableBody>
                  {visible.map((room) => <TableRow
                    key={room.id}
                    hover
                    tabIndex={0}
                    role="button"
                    onClick={() => navigate(`/cms/rooms/${encodeURIComponent(room.id)}/edit`)}
                    onKeyDown={(event) => {
                      if (!['Enter', ' '].includes(event.key)) return;
                      event.preventDefault();
                      navigate(`/cms/rooms/${encodeURIComponent(room.id)}/edit`);
                    }}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                        <Avatar variant="rounded" src={room.coverImage || room.images[0] || undefined} sx={{ width: 46, height: 46 }}><DoorOpen size={20} /></Avatar>
                        <Box><Typography variant="body2" title={room.id} sx={{ fontWeight: 800 }}>{room.type}</Typography>
                          <Typography variant="caption" color="text.secondary">{room.area} m² · {room.maxOccupants} người</Typography></Box>
                      </Stack>
                    </TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 700 }}>{room.buildingCode}</Typography><Typography variant="caption" color="text.secondary">{room.buildingName}</Typography></TableCell>
                    
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 800 }}>{formatMoney(room.price)}</Typography></TableCell>
                    <TableCell><UnitStatusChips room={room} onEdit={() => openEditor(room)} /></TableCell>
                    <CmsActionsCell>{renderActions(room)}</CmsActionsCell>
                  </TableRow>)}
                </TableBody>
              </Table>
            </TableContainer>
            <Stack divider={<Divider />} sx={{ display: { xs: 'flex', md: 'none' } }}>
              {visible.map((room) => <Box key={room.id} sx={{ p: 2 }}>
                <Stack direction="row" spacing={1.25} sx={{ alignItems: 'start' }}>
                  <Avatar variant="rounded" src={room.coverImage || room.images[0] || undefined} sx={{ width: 50, height: 50 }}><DoorOpen size={20} /></Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800 }}>{room.type}</Typography>
                    <Typography variant="body2" color="text.secondary">{room.buildingCode} · {formatMoney(room.price)}</Typography>
                    <Box sx={{ mt: 1 }}><UnitStatusChips room={room} onEdit={() => openEditor(room)} /></Box>
                  </Box>
                  {renderActions(room)}
                </Stack>
              </Box>)}
            </Stack>
          </>}

      {canShowPagination && <TablePagination component="div" count={totalRooms} page={page} rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10, 25, 50]} labelRowsPerPage="Số dòng:" labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        onPageChange={(_, nextPage) => setPage(nextPage)} onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(0); }}
        sx={{ borderTop: 1, borderColor: 'divider' }} />}
    </CmsListCard>

    

    {details && <RoomDetailsDialog room={details} onClose={() => setDetails(null)} onEdit={() => {
      navigate(`/cms/rooms/${encodeURIComponent(details.id)}/edit`);
      setDetails(null);
    }} />}

    <ConfirmDialog open={Boolean(action)} loading={busy} onClose={() => setAction(null)} onConfirm={performAction}
      title={action?.kind === 'delete' ? 'Xóa vĩnh viễn phòng?' : action?.kind === 'restore' ? 'Khôi phục phòng?' : 'Lưu trữ phòng?'}
      description={action ? action.kind === 'delete'
        ? `Xóa “${action.room.type}”? Không xóa được khi phòng còn căn hoặc đã có lịch xem.`
        : action.kind === 'restore'
          ? `Khôi phục “${action.room.type}” về trạng thái hoạt động?`
          : `Lưu trữ “${action.room.type}”? Các căn được giữ nguyên và phòng sẽ ẩn khỏi website.` : ''}
      confirmLabel={action?.kind === 'delete' ? 'Xóa vĩnh viễn' : action?.kind === 'restore' ? 'Khôi phục' : 'Lưu trữ'}
      danger={action?.kind === 'delete'} />

  </Stack>;
}
