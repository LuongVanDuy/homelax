import { getCmsNavigation } from '../../cms/navigation';
import { useRecordDialogs } from '../../cms/recordDialogs';
import { Check, Eye, CalendarClock, CalendarDays, Filter, Plus, ReceiptText, Search, UserRoundPlus } from 'lucide-react';
import { CmsRowActions, CmsActionsCell, CmsFilterField, CmsPageHeader, CmsQueueTabs, CmsListCard, CmsFilterBar, CmsBadge as Chip, CmsTable as Table, CmsTablePagination as TablePagination } from '../../../components/cms';

import { useState } from 'react';
import { Autocomplete, Box, Button, Divider, InputAdornment, LinearProgress, MenuItem, Stack, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';

import { useCmsRecordDialog } from '../../cms/useCmsRecordDialog';
import { useCmsPageBounds } from '../../cms/useCmsPageBounds';
import type { BookingQueue, BookingStatus, BookingSummary } from '@tinyhouse/contracts';
import type { AppIdentity } from '../../auth/identityStore';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { toast } from '../../../lib/toast';
import { DatePickerField } from '../../../components/ui/forms/DatePickerField';
import { EmptyState } from '../../../components/ui/feedback/EmptyState';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { updateAutocompleteSearch, useStableAutocompleteOptions } from '../../../hooks/useStableAutocompleteOptions';
import { useBuildingsPageQuery } from '../../buildings/api';
import { useBookingAssigneesQuery, useBookingsPageQuery, useBookingStatsQuery, useTransitionBookingMutation } from '../api';
import { BookingAssignmentDialog } from '../components/BookingAssignmentDialog';
import { BookingRescheduleDialog } from '../components/BookingRescheduleDialog';
import { BookingCreateDialog } from '../components/BookingCreateDialog';
import { BookingDetailsDialog } from '../components/BookingDetailsDialog';

type BookingWorkflow = 'today' | 'pending' | 'overdue' | 'unassigned' | 'upcoming' | 'viewed' | 'cancelled' | 'all';

const WORKFLOWS: Record<BookingWorkflow, { status?: BookingStatus; queue?: BookingQueue }> = {
  today: { queue: 'today' },
  pending: { status: 'Chờ xác nhận' },
  overdue: { queue: 'overdue' },
  unassigned: { queue: 'unassigned' },
  upcoming: { queue: 'upcoming' },
  viewed: { status: 'Đã xem phòng' },
  cancelled: { status: 'Đã huỷ' },
  all: {},
};

function isOverdue(booking: BookingSummary) {
  return ['Chờ xác nhận', 'Đã xác nhận'].includes(booking.status)
    && Boolean(booking.appointmentAt) && Date.parse(booking.appointmentAt!) < Date.now();
}

function statusColor(status: string) {
  if (status === 'Đã xác nhận') return 'success' as const;
  if (['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(status)) return 'info' as const;
  if (['Đã huỷ', 'Đã hủy'].includes(status)) return 'error' as const;
  return 'warning' as const;
}

function appointmentLabel(booking: BookingSummary) {
  const date = (booking.appointmentDate || '').split('-').reverse().join('/');
  return [date, booking.appointmentTime].filter(Boolean).join(' · ') || 'Chưa có thời gian';
}

function nextAction(booking: BookingSummary) {
  if (booking.dealId) return `Đã chuyển sang ${booking.dealId}`;
  if (isOverdue(booking)) return booking.status === 'Đã xác nhận'
    ? 'Đã quá giờ hẹn: ghi nhận khách đã xem, đổi lịch hoặc hủy'
    : 'Đã quá giờ hẹn: liên hệ khách để đổi lịch hoặc hủy';
  if (booking.status === 'Chờ xác nhận') return 'Xác nhận lịch với khách';
  if (booking.status === 'Đã xác nhận') {
    return booking.assignedUserId ? 'Chờ khách đến xem' : 'Phân người phụ trách';
  }
  if (['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(booking.status)) {
    return 'Ghi kết quả / tạo giao dịch nếu khách thuê';
  }
  return 'Lịch đã kết thúc';
}

function BookingStatusChip({ booking }: { booking: BookingSummary }) {
  return <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
    <Chip size="small" label={booking.status} color={statusColor(booking.status)} variant="outlined" />
    {isOverdue(booking) && <Chip size="small" label="Quá giờ hẹn" color="error" variant="outlined" />}
  </Stack>;
}

export function BookingsPage({ currentUser }: { currentUser: AppIdentity }) {
  const dialogs = useCmsRecordDialog('booking', ['createForCustomer']);
  const [search, setSearch] = useState('');
  const [workflow, setWorkflow] = useState<BookingWorkflow>(() => {
    const requested = dialogs.params.get('group') || '';
    return requested in WORKFLOWS ? requested as BookingWorkflow : currentUser?.bookingScope === 'assigned' ? 'today' : 'pending';
  });
  const [assigning, setAssigning] = useState<BookingSummary | null>(null);
  const [rescheduling, setRescheduling] = useState<BookingSummary | null>(null);
  const [advancing, setAdvancing] = useState<{ booking: BookingSummary; transition: 'confirm' | 'markViewed' } | null>(null);
  const records = useRecordDialogs();
  const transitionMutation = useTransitionBookingMutation();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [building, setBuilding] = useState('');
  const [buildingSearch, setBuildingSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [assignee, setAssignee] = useState('');
  const [sort, setSort] = useState('appointment-asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { selectedId, createOpen, openDetails: openBooking } = dialogs;
  const createForCustomer = dialogs.params.get('createForCustomer') || undefined;
  const debouncedSearch = useDebouncedValue(search, 350);
  const debouncedBuildingSearch = useDebouncedValue(buildingSearch, 300);
  const canFilterAssignee = currentUser?.bookingScope === 'all';
  const canCreateBooking = currentUser?.bookingScope === 'all' && Boolean(currentUser?.bookingCanAssign);
  const guideOnly = currentUser?.bookingScope === 'assigned';
  const hasCmsInventory = getCmsNavigation(currentUser).some((item) => item.code === 'buildings');

  const sortParams = sort === 'appointment-desc'
    ? { sort: 'appointmentDate' as const, order: 'desc' as const }
    : sort === 'created-desc'
      ? { sort: 'createdAt' as const, order: 'desc' as const }
      : { sort: 'appointmentDate' as const, order: 'asc' as const };

  const query = useBookingsPageQuery({
    page: page + 1,
    pageSize: rowsPerPage,
    search: debouncedSearch,
    status: WORKFLOWS[workflow].status || '',
    queue: WORKFLOWS[workflow].queue || '',
    customerId: '',
    building,
    dateFrom,
    dateTo,
    assignee: canFilterAssignee ? assignee : '',
    ...sortParams,
  });
  const stats = useBookingStatsQuery();
  const assigneesQuery = useBookingAssigneesQuery('', canFilterAssignee && advancedOpen);
  const buildingsQuery = useBuildingsPageQuery({
    scope: hasCmsInventory ? 'cms' : 'public',
    page: 1,
    pageSize: 200,
    search: debouncedBuildingSearch,
    status: '',
    sort: 'name',
    order: 'asc',
  }, advancedOpen);

  const bookings = query.data?.items || [];
  const total = query.data?.pagination.total || 0;
  const { correcting, canShowPagination } = useCmsPageBounds(page, rowsPerPage, query, setPage);
  const hasFilters = Boolean(search.trim() || building || dateFrom || dateTo || (canFilterAssignee && assignee));
  const buildingAutocomplete = useStableAutocompleteOptions(
    buildingsQuery.data?.items || [],
    building ? [building] : [],
    (item) => item.id,
  );
  const buildingOptions = buildingAutocomplete.options;

  const counts = stats.data;

  const advance = async () => {
    if (!advancing) return;
    try {
      await transitionMutation.mutateAsync({ id: advancing.booking.id, command: { transition: advancing.transition } });
      toast.success(advancing.transition === 'confirm' ? 'Đã xác nhận lịch xem.' : 'Đã ghi nhận khách xem phòng.');
      setAdvancing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật lịch xem.');
    }
  };

  const rowActions = (booking: BookingSummary) => {
    const open = ['Chờ xác nhận', 'Đã xác nhận'].includes(booking.status);
    const canTransition = Boolean(currentUser?.bookingCanTransition);
    return <CmsRowActions actions={[
      { id: 'confirm', primary: true, label: 'Xác nhận', icon: <Check />, hidden: !canTransition || currentUser?.bookingScope !== 'all' || booking.status !== 'Chờ xác nhận' || isOverdue(booking),
        onClick: () => setAdvancing({ booking, transition: 'confirm' }) },
      { id: 'viewed', primary: true, label: 'Đã xem phòng', icon: <Check />, hidden: !canTransition || booking.status !== 'Đã xác nhận',
        onClick: () => setAdvancing({ booking, transition: 'markViewed' }) },
      { id: 'deal', primary: true, label: 'Tạo giao dịch', icon: <ReceiptText />,
        hidden: !currentUser?.dealCanCreate || !booking.customerId || Boolean(booking.dealId) || !['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(booking.status),
        onClick: () => records.open({ type: 'createDeal', bookingId: booking.id }) },
      { id: 'reschedule', label: 'Đổi giờ hẹn', icon: <CalendarClock />, hidden: !open || !currentUser?.bookingCanReschedule,
        onClick: () => setRescheduling(booking) },
      { id: 'assign', label: booking.assignedUserId ? 'Đổi người phụ trách' : 'Phân người phụ trách', icon: <UserRoundPlus />,
        hidden: !open || !(booking.assignedUserId ? currentUser?.bookingCanReassign : currentUser?.bookingCanAssign),
        onClick: () => setAssigning(booking) },
      { id: 'view', label: 'Xem chi tiết', icon: <Eye />, onClick: () => openBooking(booking.id) },
    ]} />;
  };

  const clearAdvanced = () => {
    setBuilding('');
    setBuildingSearch('');
    setDateFrom('');
    setDateTo('');
    setAssignee('');
    setSort('appointment-asc');
    setPage(0);
  };

  return <Stack spacing={3}>
    <CmsPageHeader title={<> Lịch xem phòng </>} description={guideOnly ? 'Lịch được giao cho bạn. Sau khi dẫn khách, bấm Đã xem phòng.' : 'Xác nhận lịch, phân người dẫn khách và tạo giao dịch khi khách muốn thuê.'} actions={<><Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {canCreateBooking && <Button
          variant="contained"
          startIcon={<Plus size={17} />}
          onClick={dialogs.openCreate}
        >
          Tạo lịch xem
        </Button>}
      </Stack></>} />

    <CmsListCard variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ height: 3 }}>{(query.isFetching || stats.isFetching) && <LinearProgress sx={{ height: 3 }} />}</Box>

      <CmsQueueTabs label="Nhóm lịch xem" value={workflow}
        onChange={(value) => { setWorkflow(value); setPage(0); }}
        tabs={[
          { value: 'today', label: 'Hôm nay', count: counts?.today },
          { value: 'pending', label: 'Cần xác nhận', count: counts?.pending, attention: true },
          { value: 'overdue', label: 'Quá giờ hẹn', count: counts?.overdue, attention: true },
          ...(canFilterAssignee ? [{ value: 'unassigned' as const, label: 'Chưa phân công', count: counts?.unassigned }] : []),
          { value: 'upcoming', label: 'Sắp xem', count: counts?.upcoming },
          { value: 'viewed', label: 'Đã xem' },
          { value: 'cancelled', label: 'Đã hủy' },
          { value: 'all', label: 'Tất cả', count: counts?.total },
        ]} />

      <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
        <CmsFilterBar inset>
          <CmsFilterField
            fullWidth
            label="Tìm lịch xem"
            placeholder="Mã lịch, tên khách, SĐT, tòa, phòng…"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(0); }}
            slotProps={{
              input: {
                startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment>,
              },
            }}
          />
          <Button
            variant={advancedOpen ? 'contained' : 'outlined'}
            startIcon={<Filter size={17} />}
            onClick={() => setAdvancedOpen((value) => !value)}
            sx={{ minWidth: 140 }}
          >
            Lọc thêm
          </Button>
        </CmsFilterBar>

        {advancedOpen && <Box sx={{
          display: 'grid',
          gap: 1.5,
          mt: 1.5,
          gridTemplateColumns: { xs: '1fr', md: canFilterAssignee ? 'repeat(5, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))' },
        }}>
          <Autocomplete
            options={buildingOptions}
            value={buildingOptions.find((item) => item.id === building || item.code === building) || null}
            onChange={(_, item) => {
              buildingAutocomplete.rememberOption(item);
              setBuilding(item?.id || '');
              setPage(0);
            }}
            onInputChange={(_, value, reason) => updateAutocompleteSearch(setBuildingSearch, value, reason)}
            loading={buildingsQuery.isFetching}
            getOptionLabel={(item) => `${item.code} · ${item.name}`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => <TextField {...params} label="Tòa nhà" />}
          />
          <DatePickerField label="Từ ngày" value={dateFrom} maxDate={dateTo || undefined}
            onChange={(value) => { setDateFrom(value); setPage(0); }} />
          <DatePickerField label="Đến ngày" value={dateTo} minDate={dateFrom || undefined}
            onChange={(value) => { setDateTo(value); setPage(0); }} />
          {canFilterAssignee && <SearchSelect label="Người dẫn khách" people placeholder="Tất cả" value={assignee}
            onChange={(value) => { setAssignee(value); setPage(0); }} loading={assigneesQuery.isFetching}
            options={[{ id: 'unassigned', label: 'Chưa phân công' }, { id: 'me', label: 'Tôi phụ trách' }, ...peopleOptions(assigneesQuery.data)]} />}
          <TextField select label="Sắp xếp" value={sort}
            onChange={(event) => { setSort(event.target.value); setPage(0); }}>
            <MenuItem value="appointment-asc">Lịch gần nhất</MenuItem>
            <MenuItem value="appointment-desc">Lịch xa nhất</MenuItem>
            <MenuItem value="created-desc">Mới gửi gần nhất</MenuItem>
          </TextField>
          <Button onClick={clearAdvanced}>Xóa lọc thêm</Button>
        </Box>}
      </Box>

      <Divider />

      {query.isError && <ErrorState
        title="Không tải được lịch xem"
        description="Vui lòng kiểm tra kết nối và thử lại."
        action={<Button onClick={() => void query.refetch()}>Thử lại</Button>}
      />}

      {query.isPending || correcting ? <LoadingState label="Đang tải lịch xem…" minHeight={320} /> :
        !query.data ? null :
        !bookings.length ? <EmptyState
          icon={<CalendarDays size={36} />}
          title={hasFilters ? 'Không tìm thấy lịch phù hợp' : 'Không có lịch trong nhóm này'}
          description={workflow === 'pending' && !hasFilters
            ? 'Các lịch khách mới gửi và đang chờ xác nhận sẽ xuất hiện tại đây.'
            : 'Thử nhóm khác hoặc thay đổi bộ lọc.'}
          action={hasFilters || workflow !== 'all' ? <Button onClick={() => {
            if (!hasFilters) setWorkflow('all');
            setSearch('');
            clearAdvanced();
          }}>{hasFilters ? 'Xóa bộ lọc' : 'Xem tất cả lịch'}</Button> : undefined}
        /> : <>
          <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table aria-label="Danh sách lịch xem phòng">
              <TableHead><TableRow>
                <TableCell>Thời gian</TableCell>
                <TableCell>Khách hàng</TableCell>
                <TableCell>Phòng muốn xem</TableCell>
                <TableCell>Phụ trách</TableCell>
                <TableCell>Trạng thái / việc tiếp theo</TableCell>
              <CmsActionsCell>Thao tác</CmsActionsCell></TableRow></TableHead>
              <TableBody>{bookings.map((booking) => <TableRow
                key={booking.id}
                hover
                tabIndex={0}
                role="button"
                onClick={() => openBooking(booking.id)}
                onKeyDown={(event) => {
                  if (!['Enter', ' '].includes(event.key)) return;
                  event.preventDefault();
                  openBooking(booking.id);
                }}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>
                  <Typography variant="body2" title={booking.id} sx={{ fontWeight: 800 }}>{appointmentLabel(booking)}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{booking.customerName || 'Khách'}</Typography>
                  <Typography variant="caption" color="text.secondary">{booking.phone || booking.email || '-'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{booking.buildingCode || booking.buildingName || '-'}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {[booking.roomTypeName, booking.roomNumber].filter(Boolean).join(' · ') || 'Chưa chọn phòng'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{booking.assignedUserName || 'Chưa phân công'}</Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 220 }}>
                  <BookingStatusChip booking={booking} />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.6 }}>
                    {nextAction(booking)}
                  </Typography>
                </TableCell>
              <CmsActionsCell>{rowActions(booking)}</CmsActionsCell></TableRow>)}</TableBody>
            </Table>
          </TableContainer>

          <Stack divider={<Divider />} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {bookings.map((booking) => <Box key={booking.id} role="button" tabIndex={0}
              onClick={() => openBooking(booking.id)}
              onKeyDown={(event) => {
                if (!['Enter', ' '].includes(event.key)) return;
                event.preventDefault();
                openBooking(booking.id);
              }}
              sx={{ p: 2, cursor: 'pointer' }}>
              <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">{appointmentLabel(booking)}</Typography>
                  <Typography sx={{ fontWeight: 800 }}>{booking.customerName || 'Khách'}</Typography>
                </Box>
                <BookingStatusChip booking={booking} />
              </Stack>
              <Typography variant="body2" sx={{ mt: 1, fontWeight: 700 }}>
                {booking.buildingCode || booking.buildingName || '-'} · {[booking.roomTypeName, booking.roomNumber].filter(Boolean).join(' · ') || 'Chưa chọn phòng'}
              </Typography>
              <Typography variant="caption" color="text.secondary">{nextAction(booking)}</Typography>
            {rowActions(booking)}</Box>)}
          </Stack>
        </>}

      {canShowPagination && <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage="Số dòng:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        onPageChange={(_, value) => setPage(value)}
        onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(0); }}
        sx={{ borderTop: 1, borderColor: 'divider' }}
      />}
    </CmsListCard>

    {createOpen && canCreateBooking && <BookingCreateDialog
      initialCustomerId={createForCustomer}
      key={createForCustomer}
      onClose={dialogs.close}
      onCreated={(id) => {
        openBooking(id);
        void query.refetch();
      }}
    />}

    {selectedId && <BookingDetailsDialog
      key={selectedId}
      bookingId={selectedId}
      currentUser={currentUser}
      onClose={dialogs.close}
    />}

    {assigning && <BookingAssignmentDialog
      booking={assigning}
      canReassign={Boolean(currentUser?.bookingCanReassign)}
      onClose={() => setAssigning(null)}
      onSaved={() => void query.refetch()}
    />}
    {rescheduling && <BookingRescheduleDialog booking={rescheduling} onClose={() => setRescheduling(null)} onSaved={() => void query.refetch()} />}
    <ConfirmDialog open={Boolean(advancing)} loading={transitionMutation.isPending}
      onClose={() => setAdvancing(null)} onConfirm={advance}
      title={advancing?.transition === 'confirm' ? 'Xác nhận lịch xem?' : 'Khách đã xem phòng?'}
      description={advancing ? `${advancing.booking.customerName || 'Khách'} · ${appointmentLabel(advancing.booking)} · ${[advancing.booking.buildingCode, advancing.booking.roomNumber].filter(Boolean).join(' - ')}. Trạng thái không quay lại được sau khi lưu.` : ''}
      confirmLabel={advancing?.transition === 'confirm' ? 'Xác nhận lịch' : 'Đã xem phòng'} />
  </Stack>;
}
