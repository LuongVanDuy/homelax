import { CmsPageHeader, CmsBadge as Chip } from '../../../components/cms';
import { type ReactNode } from 'react';
import { Alert, Box, Button, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { Building2, CalendarClock, ChevronRight, CircleCheck, Clock, DoorOpen, House, Inbox, MapPin, ReceiptText, UserRoundCheck, UserRoundPlus, type LucideIcon } from 'lucide-react';
import { Link as RouterLink } from 'react-router';
import type { AppIdentity } from '../../auth/identityStore';
import { getCmsNavigation, isCmsAdministrator } from '../../cms/navigation';
import { useBuildingStatsQuery } from '../../buildings/api';
import { useRoomsPageQuery, useRoomStatsQuery } from '../../rooms/api';
import { TodayBookings } from '../components/TodayBookings';
import { useBookingStatsQuery } from '../../bookings/api';
import { useDealStatsQuery } from '../../deals/api';
import { useIntakeList } from '../../intake/intake.api';
import { useUserStatsQuery } from '../../users/api';

type MetricCardProps = {
  title: string;
  value: number | undefined;
  helper: ReactNode;
  icon: LucideIcon;
  loading: boolean;
  to?: string;
  actionLabel?: string;
};

function formatCount(value: number | undefined) {
  return value === undefined ? '-' : new Intl.NumberFormat('vi-VN').format(value);
}

function MetricCard({
  title,
  value,
  helper,
  icon: Icon,
  loading,
  to,
  actionLabel,
}: MetricCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        minWidth: 0,
        minHeight: 176,
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        borderColor: 'divider',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'action.hover',
            color: 'primary.main',
            flex: '0 0 auto',
          }}
        >
          <Icon size={20} aria-hidden="true" />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      </Stack>

      {loading ? (
        <Skeleton width={72} height={44} />
      ) : (
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>
          {formatCount(value)}
        </Typography>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.6 }}>
        {helper}
      </Typography>

      {to && actionLabel && (
        <Box sx={{ mt: 'auto', pt: 2 }}><Button
          component={RouterLink}
          to={to}
          size="small"
          variant="text"
        >
          {actionLabel}
        </Button></Box>
      )}
    </Paper>
  );
}

type WorkItem = {
  key: string;
  label: string;
  hint: string;
  count: number | undefined;
  icon: LucideIcon;
  to: string;
};

/** What is waiting now, most urgent first. Finished queues collapse into one quiet line. */
function WorkQueue({ items, loading, failed }: { items: WorkItem[]; loading: boolean; failed: boolean }) {
  const waiting = items.filter((item) => (item.count ?? 0) > 0);
  const done = items.filter((item) => item.count === 0);
  return <Paper variant="outlined" sx={{ borderRadius: '12px', overflow: 'hidden' }}>
    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700, px: 2.5, py: 2 }}>Việc cần làm</Typography>
    {waiting.map((item) => <Box key={item.key} component={RouterLink} to={item.to} sx={{
      display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1.5, minHeight: 64,
      borderTop: 1, borderColor: 'divider', color: 'text.primary', textDecoration: 'none',
      '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
    }}>
      <Box sx={{ color: 'primary.main', display: 'flex' }}><item.icon size={20} aria-hidden="true" /></Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.label}</Typography>
        <Typography variant="caption" color="text.secondary">{item.hint}</Typography>
      </Box>
      <Typography sx={{ fontWeight: 800, fontSize: 20 }}>{formatCount(item.count)}</Typography>
      <ChevronRight size={18} aria-hidden="true" />
    </Box>)}
    {loading && !waiting.length && <Box sx={{ px: 2.5, pb: 2 }}><Skeleton height={48} /><Skeleton height={48} /></Box>}
    {!loading && !failed && !waiting.length && <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, pb: 2 }}>
      Không có việc nào đang chờ.
    </Typography>}
    {waiting.length > 0 && done.length > 0 && <Stack direction="row" spacing={1} sx={{
      alignItems: 'center', px: 2.5, py: 1.5, borderTop: 1, borderColor: 'divider', color: 'text.secondary',
    }}>
      <CircleCheck size={16} aria-hidden="true" />
      <Typography variant="caption">Đã xong: {done.map((item) => item.label).join(', ')}</Typography>
    </Stack>}
  </Paper>;
}

export function DashboardPage({ currentUser }: { currentUser: AppIdentity }) {
  const authenticated = Boolean(currentUser?.id);
  const admin = isCmsAdministrator(currentUser);
  const navigation = getCmsNavigation(currentUser);
  const canOpen = (code: string) => navigation.some((item) => item.code === code);

  const showBuildings = canOpen('buildings');
  const showRooms = canOpen('rooms');
  const buildings = useBuildingStatsQuery(authenticated && showBuildings);
  const rooms = useRoomStatsQuery(authenticated && showRooms);
  const emptyRooms = useRoomsPageQuery({ scope: 'cms', page: 1, pageSize: 1, lifecycleStatus: 'active', availability: 'empty' }, authenticated && showRooms);
  const handlesBookings = Boolean(admin || currentUser?.bookingCanTransition || currentUser?.bookingCanAssign);
  const showBookings = canOpen('bookings');
  const bookings = useBookingStatsQuery(authenticated && showBookings);
  const users = useUserStatsQuery(authenticated && admin);

  const showDeals = canOpen('deals');
  const deals = useDealStatsQuery(authenticated && showDeals);
  const showIntake = canOpen('intake');
  const intake = useIntakeList({ status: 'new', page: 1, pageSize: 1 }, authenticated && showIntake);

  const workQueries = [
    ...(showBookings ? [bookings] : []), ...(showBuildings ? [buildings] : []), ...(showRooms ? [emptyRooms] : []), ...(showDeals ? [deals] : []),
    ...(showIntake ? [intake] : []), ...(admin ? [users] : []),
  ];
  const workFailed = workQueries.some((query) => query.isError);
  const hasError = buildings.isError || rooms.isError || workFailed;
  const workItems: WorkItem[] = [
    ...(showBookings && handlesBookings ? [
      { key: 'overdue', label: 'Lịch xem quá giờ hẹn', hint: 'Ghi nhận kết quả, đổi lịch hoặc hủy', count: bookings.data?.overdue, icon: Clock, to: '/cms/bookings?group=overdue' },
      ...(currentUser?.bookingScope === 'all' || admin ? [{ key: 'pending', label: 'Lịch xem chờ xác nhận', hint: 'Gọi khách và xác nhận giờ hẹn', count: bookings.data?.pending, icon: CalendarClock, to: '/cms/bookings?group=pending' }, { key: 'unassigned', label: 'Lịch xem chưa phân công', hint: 'Chọn người dẫn khách xem phòng', count: bookings.data?.unassigned, icon: UserRoundPlus, to: '/cms/bookings?group=unassigned' }] : []),
    ] : []),
    ...(showDeals ? [{ key: 'deals', label: 'Giao dịch thuê cần xử lý', hint: 'Chờ ký, chờ cọc, thiếu lịch thuê hoặc hết lịch thuê', count: deals.data?.todo, icon: ReceiptText, to: '/cms/deals?group=todo' }] : []),
    ...(showIntake ? [{ key: 'intake', label: 'Yêu cầu tư vấn mới', hint: 'Liên hệ và cập nhật kết quả', count: intake.data?.pagination.total, icon: Inbox, to: '/cms/intake?group=new' }] : []),
    ...(showBuildings ? [{ key: 'location', label: 'Tòa chưa có vị trí bản đồ', hint: 'Thêm vị trí để khách tìm thấy trên bản đồ', count: buildings.data?.missingCoordinates, icon: MapPin, to: '/cms/buildings?location=missing' }] : []),
    ...(showRooms ? [{ key: 'emptyRooms', label: 'Phòng chưa có mã căn', hint: 'Thêm mã căn để khách đặt lịch được', count: emptyRooms.data?.pagination.total, icon: DoorOpen, to: '/cms/rooms?availability=empty' }] : []),
    ...(admin ? [{ key: 'users', label: 'Tài khoản chờ duyệt', hint: 'Kiểm tra thông tin và gán vai trò', count: users.data?.pending, icon: UserRoundCheck, to: '/cms/users?review=pending' }] : []),
  ];

  if (!authenticated) {
    return <Alert severity="error">Không có phiên đăng nhập hợp lệ để tải tổng quan.</Alert>;
  }

  const nothingAssigned = !admin && showBuildings && buildings.data?.active === 0 && buildings.data.archived === 0;
  const cards: MetricCardProps[] = [
    ...(showBuildings ? [{
      title: 'Tòa nhà đang hoạt động',
      value: buildings.data?.active,
      helper: buildings.data ? `${formatCount(buildings.data.archived)} tòa đang lưu trữ` : 'Dữ liệu theo phạm vi tài khoản hiện tại',
      icon: Building2,
      loading: buildings.isLoading,
      to: canOpen('buildings') ? '/cms/buildings' : undefined,
      actionLabel: canOpen('buildings') ? 'Mở danh sách tòa nhà' : undefined,
    }] : []),
    ...(showRooms ? [{
      title: 'Phòng đang hoạt động',
      value: rooms.data?.activeTypes,
      helper: rooms.data ? `${formatCount(rooms.data.archivedTypes)} phòng đang lưu trữ` : 'Dữ liệu theo phạm vi tài khoản hiện tại',
      icon: House,
      loading: rooms.isLoading,
      to: canOpen('rooms') ? '/cms/rooms' : undefined,
      actionLabel: canOpen('rooms') ? 'Mở danh sách phòng' : undefined,
    },
    {
      title: 'Căn đang trống',
      value: rooms.data?.vacantUnits,
      helper: rooms.data ? `Trên ${formatCount(rooms.data.totalUnits)} căn đang quản lý` : 'Theo số căn thực tế đang quản lý',
      icon: DoorOpen,
      loading: rooms.isLoading,
      to: canOpen('rooms') ? '/cms/rooms?availability=available' : undefined,
      actionLabel: canOpen('rooms') ? 'Xem căn trống' : undefined,
    }] : []),
  ];

  return (
    <Stack spacing={3}>
      <CmsPageHeader title={`Chào ${currentUser?.name || 'bạn'}`} description="Việc đang chờ bạn và số liệu chính." actions={<><Chip label={String(currentUser?.roleName || 'Tài khoản hệ thống')} variant="outlined" /></>} />

      {hasError && (
        <Alert severity="warning">
          Một số số liệu chưa tải được. Các mục còn lại vẫn hiển thị bình thường.
        </Alert>
      )}

      {nothingAssigned && <Alert severity="info">Bạn chưa được giao tòa nhà nào. Hãy nhờ quản trị viên giao tòa tại mục Tòa nhà.</Alert>}

      {showBookings && <TodayBookings />}

      {workItems.length > 0 && !nothingAssigned && <WorkQueue items={workItems} loading={workQueries.some((query) => query.isLoading)} failed={workFailed} />}

      {cards.length > 0 && !nothingAssigned && <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(3, minmax(0, 1fr))',
          },
          gap: 2,
        }}
      >
        {cards.map((card) => <MetricCard key={card.title} {...card} />)}
      </Box>}
    </Stack>
  );
}
