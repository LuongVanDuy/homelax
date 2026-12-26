import { Box, Button, ButtonBase, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { CalendarCheck, Phone } from 'lucide-react';
import { Link as RouterLink } from 'react-router';
import { CmsBadge } from '../../../components/cms';
import { useBookingsPageQuery } from '../../bookings/api';
import { useRecordDialogs } from '../../cms/recordDialogs';

/** Today's viewings with a tap-to-call number: the first thing a guide needs on the way out. */
export function TodayBookings() {
  const records = useRecordDialogs();
  const query = useBookingsPageQuery({ queue: 'today', page: 1, pageSize: 8, sort: 'appointmentDate', order: 'asc' });
  const bookings = [...(query.data?.items || [])].sort((a, b) => String(a.appointmentAt).localeCompare(String(b.appointmentAt)));
  return <Paper variant="outlined" sx={{ borderRadius: '12px', overflow: 'hidden' }}>
    <Stack direction="row" sx={{ px: 2.5, py: 1.5, alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>Lịch xem hôm nay</Typography>
      <Button component={RouterLink} to="/cms/bookings?group=upcoming" sx={{ mr: -1.5, whiteSpace: 'nowrap !important' }}>Lịch sắp tới</Button>
    </Stack>
    {query.isPending ? <Box sx={{ px: 2.5, pb: 2 }}><Skeleton height={48} /></Box>
      : query.isError ? <Stack direction="row" sx={{ px: 2.5, pb: 2, gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="error">Chưa tải được lịch hôm nay.</Typography>
        <Button size="small" onClick={() => void query.refetch()} disabled={query.isFetching}>Tải lại</Button>
      </Stack>
      : !bookings.length ? <Stack sx={{ px: 2.5, pt: 2, pb: 4, gap: 1, alignItems: 'center', textAlign: 'center', color: 'text.secondary' }}>
        <CalendarCheck size={32} strokeWidth={1.5} aria-hidden="true" />
        <Typography variant="body2">Hôm nay chưa có lịch xem nào đang mở.</Typography>
      </Stack>
      : bookings.map((booking) => <Stack key={booking.id} direction="row" sx={{ alignItems: 'center', gap: 2, px: 2.5, py: 1, borderTop: 1, borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 800, width: 52, flexShrink: 0 }}>{booking.appointmentTime}</Typography>
        <ButtonBase onClick={() => records.open({ type: 'booking', id: booking.id })}
          sx={{ flex: 1, minWidth: 0, display: 'block', textAlign: 'left', py: 0.5, borderRadius: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{booking.customerName}</Typography>
          <Typography variant="caption" color="text.secondary">
            {[booking.buildingCode, booking.roomNumber].filter(Boolean).join(' · ')} · {booking.assignedUserName || 'Chưa phân công'}
          </Typography>
        </ButtonBase>
        <CmsBadge size="small" label={booking.status} color={booking.status === 'Đã xác nhận' ? 'success' : 'warning'} />
        {booking.phone && <Button component="a" href={`tel:${booking.phone}`} aria-label={`Gọi ${booking.customerName}`} startIcon={<Phone size={16} />}
          sx={{ display: { xs: 'inline-flex', md: 'none' } }}>Gọi</Button>}
      </Stack>)}
  </Paper>;
}
