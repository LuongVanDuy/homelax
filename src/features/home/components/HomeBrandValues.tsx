import { useId } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Check, FileText, Heart, Shield } from 'lucide-react';
import { homeBrandIntroduction, homeBrandValues } from '../homeContent';
import { homeDesign as design } from '../homeDesign';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

const icons = [FileText, Shield, Heart];

export function HomeBrandValues() {
  const titleId = useId();
  return <HomeSection tone="navy" labelledBy={titleId}>
    <HomeSectionHeading eyebrow="Cam kết của Homelax" title="Tại sao chọn Homelax?" description={homeBrandIntroduction} id={titleId} align="center" dark />
    <Box sx={{ mt: design.headingGap, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
      {homeBrandValues.map((value, index) => {
        const Icon = icons[index];
        return <Stack key={value.title} sx={{ minWidth: 0, gap: 1.5, p: { xs: 3, md: 4 }, borderRadius: '20px', bgcolor: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.10)',
          backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,0) 60%)',
          transition: `border-color .3s ${design.ease}, background-color .3s ${design.ease}, transform .3s ${design.ease}`,
          '&:hover': { borderColor: alpha(design.accent, .45), bgcolor: 'rgba(255,255,255,.06)', transform: 'translateY(-3px)' } }}>
          <Box sx={{ ...design.iconBadge, width: 52, height: 52, borderRadius: '14px', bgcolor: alpha(design.accent, .16), color: design.accent, mb: .5 }}><Icon size={28} strokeWidth={1.8} aria-hidden="true" /></Box>
          <Typography component="h3" sx={{ ...design.subheading, color: '#FFF' }}>{value.title}</Typography>
          <Typography sx={{ ...design.body, color: '#B6C2D2', minHeight: { md: 54 } }}>{value.lead}</Typography>
          <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0, gap: 1, pt: 2, borderTop: '1px solid rgba(255,255,255,.10)' }}>
            {value.points.map(point => <Stack key={point} component="li" direction="row" sx={{ alignItems: 'flex-start', gap: 1 }}>
              <Check size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 4, color: design.accent }} />
              <Typography sx={{ fontSize: '.9375rem', lineHeight: 1.7, color: '#DCE3EC' }}>{point}</Typography>
            </Stack>)}
          </Stack>
        </Stack>;
      })}
    </Box>
  </HomeSection>;
}
