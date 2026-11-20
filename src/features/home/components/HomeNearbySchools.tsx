import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { PublicLink } from '../../../app/router/PublicLink';
import { EmptyState, ErrorState } from '../../../components/ui';
import { PublicButton } from '../../../components/public';
import { PublicSchoolCard } from '../../../components/public/PublicSchoolCard';
import { useHomeSchoolsQuery } from '../api/homeSchools';
import { homeDesign as design } from '../homeDesign';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

export function HomeNearbySchools() {
  const query = useHomeSchoolsQuery();

  const items = query.data?.items || [];
  return <HomeSection tone="surface" label="Tìm phòng gần trường"><Box sx={{ display: 'grid',
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, .75fr) minmax(0, 1.25fr)' }, gap: { xs: 4, lg: 6 }, alignItems: 'stretch' }}>
    <Box component="figure" sx={{ m: 0, position: 'relative', height: { xs: 240, lg: 'auto' }, minHeight: { lg: 480 }, borderRadius: '20px', overflow: 'hidden', bgcolor: '#E2E8F0', boxShadow: design.shadow }}>
      <Box component="img" src="/images/home-campus.png" alt="Khuôn viên Đại học Bách khoa Hà Nội" loading="lazy" decoding="async"
        sx={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
      <Box component="figcaption" sx={{ position: 'absolute', inset: 'auto 0 0', p: { xs: 2.5, md: 3.5 }, pt: 10, color: '#FFF', background: 'linear-gradient(180deg, transparent, rgba(16,29,48,.35) 35%, rgba(16,29,48,.88))' }}>
        <Typography sx={{ ...design.subheading }}>Gần trường, thuận tiện mỗi ngày</Typography>
        <Typography sx={{ ...design.body, mt: .5, color: '#F1F5F9' }}>Tìm nơi ở phù hợp quanh các trường tại Hà Nội.</Typography>
      </Box>
    </Box>
    <Box sx={{ minWidth: 0, py: { lg: 1 } }}>
    <Box sx={{ mb: design.headingGap }}><HomeSectionHeading eyebrow="Gần giảng đường" title="Tìm phòng gần trường" description="Chọn trường hoặc cơ sở để xem các phòng còn trống gần bạn." /></Box>
    {query.isError ? <ErrorState title="Chưa tải được danh sách trường" description="Vui lòng thử lại sau ít phút."
      action={<PublicButton variant="outlined" disabled={query.isFetching} onClick={() => void query.refetch()}>
        {query.isFetching ? 'Đang thử lại…' : 'Thử lại'}
      </PublicButton>} />
      : query.isPending ? <Box role="status" aria-busy="true" aria-live="polite">
        <Typography color="text.secondary" sx={{ mb: 2 }}>Đang tải trường học…</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: design.gridGap }}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} aria-hidden="true" variant="rounded" animation={false} height={80} />)}</Box>
      </Box>
      : items.length === 0 ? <EmptyState title="Chưa có trường học khả dụng" description="Bạn có thể tìm phòng tại trang Tìm phòng."
        icon={<GraduationCap size={28} aria-hidden="true" />} />
      : <>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: design.gridGap }}>{items.map(school => <PublicSchoolCard key={school.id} school={school} />)}</Box>
        <Stack sx={{ mt: 3, alignItems: 'center' }}>
          <Button component={PublicLink} to="/tim-phong?nearSchool=any" variant="outlined" sx={{ minHeight: 44, px: 3 }}
            endIcon={<ArrowRight size={18} aria-hidden="true" />}>Xem thêm phòng gần trường</Button>
        </Stack>
      </>}
    </Box>
  </Box></HomeSection>;
}
