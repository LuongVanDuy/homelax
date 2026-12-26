import { CmsPageHeader, CmsBadge as Chip } from '../../../components/cms';
import { type ReactNode } from 'react';
import { Alert, Box, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { Building2, CalendarClock, ChevronRight, CircleCheck, Clock, DoorOpen, House, Inbox, MapPin, ReceiptText, UserRoundCheck, UserRoundPlus, type LucideIcon } from 'lucide-react';
import { Link as RouterLink } from 'react-router';
import { designTokens } from '../../../app/theme/tokens';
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
  to: string;
};

type Tone = 'error' | 'warning' | 'info' | 'neutral';

const { colors, shadows } = designTokens;
const toneColors: Record<Tone, { text: string; soft: string }> = {
  error: { text: '#B91C1C', soft: colors.status.errorSoft },
  warning: { text: '#92400E', soft: colors.status.warningSoft },
  info: { text: '#075985', soft: colors.status.infoSoft },
  neutral: { text: colors.navy[700], soft: colors.neutral[100] },
};

const cardLink = {
  color: 'text.primary', textDecoration: 'none', transition: 'border-color 150ms ease, box-shadow 150ms ease',
  '&:hover, &:focus-visible': { borderColor: 'primary.main', boxShadow: shadows.md },
} as const;

function formatCount(value: number | undefined) {
  return value === undefined ? '-' : new Intl.NumberFormat('vi-VN').format(value);
}

function MetricCard({ title, value, helper, icon: Icon, loading, to }: MetricCardProps) {
  return <Paper component={RouterLink} to={to} variant="outlined" sx={{ ...cardLink, minWidth: 0, p: 2, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 2 }}>
    <Box sx={{ width: 48, height: 48, borderRadius: '12px', display: 'grid', placeItems: 'center', flexShrink: 0, bgcolor: colors.brand[50], color: colors.brand[700] }}>
      <Icon size={22} aria-hidden="true" />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
      <Stack direction="row" useFlexGap sx={{ alignItems: 'baseline', columnGap: 1, flexWrap: 'wrap' }}>
        {loading ? <Skeleton width={56} height={36} />
          : <Typography component="span" sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.35, letterSpacing: '-0.02em' }}>{formatCount(value)}</Typography>}
        <Typography component="span" variant="caption" color="text.secondary">{helper}</Typography>
      </Stack>
    </Box>
    <Box sx={{ display: 'flex', flexShrink: 0, color: colors.neutral[400] }}><ChevronRight size={18} aria-hidden="true" /></Box>
  </Paper>;
}

type WorkItem = {
  key: string;
  label: string;
  hint: string;
  count: number | undefined;
  icon: LucideIcon;
  tone: Tone;
  to: string;
};

/** What is waiting now, most urgent first. Finished queues collapse into one quiet line. */
function WorkQueue({ items, loading, failed }: { items: WorkItem[]; loading: boolean; failed: boolean }) {
  const waiting = items.filter((item) => (item.count ?? 0) > 0);
  const done = items.filter((item) => item.count === 0);
  return <Paper variant="outlined" sx={{ borderRadius: '12px', p: { xs: 2, sm: 2.5 } }}>
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>Việc cần làm</Typography>
      {waiting.length > 0 && <Typography variant="caption" color="text.secondary">{waiting.length} mục đang chờ</Typography>}
    </Stack>
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
      {waiting.map((item) => {
        const tone = toneColors[item.tone];
        return <Box key={item.key} component={RouterLink} to={item.to} sx={{
          ...cardLink, display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, minHeight: 76, border: 1, borderColor: 'divider', borderRadius: '10px',
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: '10px', display: 'grid', placeItems: 'center', flexShrink: 0, bgcolor: tone.soft, color: tone.text }}>
            <item.icon size={20} aria-hidden="true" />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.label}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.45 }}>{item.hint}</Typography>
          </Box>
          <Typography component="span" sx={{ minWidth: 40, px: 1, py: 0.25, borderRadius: 999, textAlign: 'center', flexShrink: 0, fontWeight: 800, fontSize: 16, bgcolor: tone.soft, color: tone.text }}>{formatCount(item.count)}</Typography>
        </Box>;
      })}
      {loading && !waiting.length && [0, 1, 2, 3].map((key) => <Skeleton key={key} variant="rounded" height={76} />)}
    </Box>
    {!loading && !failed && !waiting.length && <Typography variant="body2" color="text.secondary">
      Không có việc nào đang chờ.
    </Typography>}
    {waiting.length > 0 && done.length > 0 && <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 2, color: 'text.secondary' }}>
      <Box sx={{ display: 'flex', flexShrink: 0, color: colors.status.success }}><CircleCheck size={16} aria-hidden="true" /></Box>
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
      { key: 'overdue', label: 'Lịch xem quá giờ hẹn', hint: 'Ghi nhận kết quả, đổi lịch hoặc hủy', count: bookings.data?.overdue, icon: Clock, tone: 'error' as const, to: '/cms/bookings?group=overdue' },
      ...(currentUser?.bookingScope === 'all' || admin ? [{ key: 'pending', label: 'Lịch xem chờ xác nhận', hint: 'Gọi khách và xác nhận giờ hẹn', count: bookings.data?.pending, icon: CalendarClock, tone: 'warning' as const, to: '/cms/bookings?group=pending' }, { key: 'unassigned', label: 'Lịch xem chưa phân công', hint: 'Chọn người dẫn khách xem phòng', count: bookings.data?.unassigned, icon: UserRoundPlus, tone: 'warning' as const, to: '/cms/bookings?group=unassigned' }] : []),
    ] : []),
    ...(showDeals ? [{ key: 'deals', label: 'Giao dịch thuê cần xử lý', hint: 'Chờ ký, chờ cọc, thiếu lịch thuê hoặc hết lịch thuê', count: deals.data?.todo, icon: ReceiptText, tone: 'info' as const, to: '/cms/deals?group=todo' }] : []),
    ...(showIntake ? [{ key: 'intake', label: 'Yêu cầu tư vấn mới', hint: 'Liên hệ và cập nhật kết quả', count: intake.data?.pagination.total, icon: Inbox, tone: 'info' as const, to: '/cms/intake?group=new' }] : []),
    ...(showBuildings ? [{ key: 'location', label: 'Tòa chưa có vị trí bản đồ', hint: 'Thêm vị trí để khách tìm thấy trên bản đồ', count: buildings.data?.missingCoordinates, icon: MapPin, tone: 'neutral' as const, to: '/cms/buildings?location=missing' }] : []),
    ...(showRooms ? [{ key: 'emptyRooms', label: 'Phòng chưa có mã căn', hint: 'Thêm mã căn để khách đặt lịch được', count: emptyRooms.data?.pagination.total, icon: DoorOpen, tone: 'neutral' as const, to: '/cms/rooms?availability=empty' }] : []),
    ...(admin ? [{ key: 'users', label: 'Tài khoản chờ duyệt', hint: 'Kiểm tra thông tin và gán vai trò', count: users.data?.pending, icon: UserRoundCheck, tone: 'warning' as const, to: '/cms/users?review=pending' }] : []),
  ];

  if (!authenticated) {
    return <Alert severity="error">Không có phiên đăng nhập hợp lệ để tải tổng quan.</Alert>;
  }

  const nothingAssigned = !admin && showBuildings && buildings.data?.active === 0 && buildings.data.archived === 0;
  const cards: MetricCardProps[] = [
    ...(showBuildings ? [{
      title: 'Tòa nhà đang hoạt động',
      value: buildings.data?.active,
      helper: buildings.data ? `${formatCount(buildings.data.archived)} tòa đang lưu trữ` : '',
      icon: Building2,
      loading: buildings.isLoading,
      to: '/cms/buildings',
    }] : []),
    ...(showRooms ? [{
      title: 'Phòng đang hoạt động',
      value: rooms.data?.activeTypes,
      helper: rooms.data ? `${formatCount(rooms.data.archivedTypes)} phòng đang lưu trữ` : '',
      icon: House,
      loading: rooms.isLoading,
      to: '/cms/rooms',
    },
    {
      title: 'Căn đang trống',
      value: rooms.data?.vacantUnits,
      helper: rooms.data ? `trên ${formatCount(rooms.data.totalUnits)} căn` : '',
      icon: DoorOpen,
      loading: rooms.isLoading,
      to: '/cms/rooms?availability=available',
    }] : []),
  ];

  const showMetrics = cards.length > 0 && !nothingAssigned;
  const showWork = workItems.length > 0 && !nothingAssigned;

  return (
    <Stack spacing={2.5}>
      <CmsPageHeader title={`Chào ${currentUser?.name || 'bạn'}`} description="Việc đang chờ bạn và số liệu chính." actions={<><Chip label={String(currentUser?.roleName || 'Tài khoản hệ thống')} variant="outlined" /></>} />

      {hasError && (
        <Alert severity="warning">
          Một số số liệu chưa tải được. Các mục còn lại vẫn hiển thị bình thường.
        </Alert>
      )}

      {nothingAssigned && <Alert severity="info">Bạn chưa được giao tòa nhà nào. Hãy nhờ quản trị viên giao tòa tại mục Tòa nhà.</Alert>}

      {/* Phones show today's viewings first; wide screens lead with the figures. */}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(12, minmax(0, 1fr))' }, alignItems: 'start' }}>
        {showMetrics && <Box sx={{ order: { xs: 3, lg: 0 }, gridColumn: { lg: '1 / -1' }, display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${cards.length}, minmax(0, 1fr))` } }}>
          {cards.map((card) => <MetricCard key={card.title} {...card} />)}
        </Box>}
        {showWork && <Box sx={{ order: { xs: 2, lg: 1 }, minWidth: 0, gridColumn: { lg: showBookings ? 'span 8' : '1 / -1' } }}>
          <WorkQueue items={workItems} loading={workQueries.some((query) => query.isLoading)} failed={workFailed} />
        </Box>}
        {showBookings && <Box sx={{ order: { xs: 1, lg: 2 }, minWidth: 0, gridColumn: { lg: showWork ? 'span 4' : '1 / -1' } }}><TodayBookings /></Box>}
      </Box>
    </Stack>
  );
}
