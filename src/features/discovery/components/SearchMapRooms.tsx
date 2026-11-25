import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { ArrowRight } from 'lucide-react';
import { useLocation } from 'react-router';
import { PUBLIC_PRICE_TEXT, type PublicRoomSearchQuery } from '@tinyhouse/contracts';
import { publicHref } from '../../../app/router/publicNavigation';
import { usePublicRoomSearchQuery } from '../../rooms/api';
import { roomSelectionHref } from '../../rooms/roomSelection';

export type SearchMapRoomFilters = Pick<PublicRoomSearchQuery, 'search' | 'roomTypeIds' | 'audience' | 'amenityIds' | 'minPrice' | 'maxPrice'>;

export function SearchMapRooms({ buildingId, filters }: { buildingId: string; filters: SearchMapRoomFilters }) {
  const location = useLocation();
  const rooms = usePublicRoomSearchQuery({
    building: buildingId, availability: 'available', sort: 'priceAsc', pageSize: 500,
    search: filters.search, roomTypeIds: filters.roomTypeIds, audience: filters.audience,
    amenityIds: filters.amenityIds, minPrice: filters.minPrice, maxPrice: filters.maxPrice,
  });
  const available = (rooms.data?.items ?? []).flatMap(room => room.roomUnits
    .filter(unit => unit.status === 'available')
    .map(unit => ({ unit, room })));

  return <Stack sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, gap: 0.75 }}>
    <Typography component="h4" sx={{ fontSize: 14, fontWeight: 700 }}>Căn trống phù hợp</Typography>
    {rooms.isPending ? <LinearProgress aria-label="Đang tải căn trống" />
      : rooms.isError ? <Box role="status">
        <Typography variant="body2">Chưa tải được danh sách phòng.</Typography>
        <Button size="small" onClick={() => void rooms.refetch()}>Thử lại</Button>
      </Box>
      : available.length === 0 ? <Typography variant="body2" color="text.secondary">Tòa này chưa có căn trống khớp bộ lọc.</Typography>
      : <Box component="ul" aria-label="Danh sách căn trống" sx={{ m: 0, p: 0, listStyle: 'none', maxHeight: 176, overflowY: 'auto', overscrollBehavior: 'contain', scrollbarGutter: 'stable' }}>
        {available.map(({ unit, room }) => <Box component="li" key={unit.id} sx={{ '& + li': { borderTop: '1px solid', borderColor: 'divider' } }}>
          <Button component="a" href={publicHref(roomSelectionHref(room.slug || room.id, unit.id), location.search)} target="_blank" rel="noopener noreferrer"
            fullWidth endIcon={<ArrowRight size={16} aria-hidden="true" />}
            sx={{ minHeight: 48, px: 0.75, textAlign: 'left', justifyContent: 'space-between', color: 'text.primary' }}>
            <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              <Typography component="span" variant="body2" sx={{ display: 'block', fontWeight: 700 }}>
                {unit.code ? `Căn ${unit.code} · ${room.type}` : room.type}
              </Typography>
              <Typography component="span" sx={{ display: 'block', fontSize: 12, color: 'text.secondary' }}>
                {room.price ? `${room.price.toLocaleString('vi-VN')} đ/tháng` : PUBLIC_PRICE_TEXT.missing_price}
              </Typography>
            </Box>
          </Button>
        </Box>)}
      </Box>}
  </Stack>;
}
