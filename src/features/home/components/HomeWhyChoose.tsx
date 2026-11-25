import { useId } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FireExtinguisher, Handshake, KeyRound, ReceiptText, UserCog, Wrench } from 'lucide-react';
import { homeBrandIntroduction, homeWhyChoose as content } from '../homeContent';
import { homeDesign as design } from '../homeDesign';
import { HomeSection, HomeSectionHeading } from './HomeSectionHeading';

// Same order as homeWhyChoose.items.
const icons = [UserCog, ReceiptText, KeyRound, Wrench, FireExtinguisher, Handshake];

/** Home position 4: six reasons in a 3×2 icon grid (2 columns on mobile). */
export function HomeWhyChoose() {
  const titleId = useId();
  return <HomeSection tone="canvas" labelledBy={titleId}>
    <HomeSectionHeading eyebrow="Cam kết vận hành" title={content.title} description={homeBrandIntroduction} id={titleId} align="center" />
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: design.headingGap, display: 'grid',
      gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, gridAutoRows: '1fr', gap: { xs: 2, md: 3 } }}>
      {content.items.map((label, index) => {
        const Icon = icons[index];
        return <Stack component="li" key={label} sx={{ ...design.card, alignItems: 'center', textAlign: 'center', gap: 2, minWidth: 0, px: { xs: 1.5, md: 3 }, py: { xs: 3, md: 4 },
          transition: 'border-color .2s ease, transform .2s ease', '&:hover': { borderColor: alpha(design.accent, .5), transform: 'translateY(-2px)' } }}>
          <Box sx={{ ...design.iconBadge, width: { xs: 56, md: 72 }, height: { xs: 56, md: 72 }, bgcolor: alpha(design.accent, .12), color: design.accent }}>
            <Icon size={32} strokeWidth={1.7} aria-hidden="true" />
          </Box>
          <Typography sx={{ fontSize: { xs: '.9375rem', md: '1.0625rem' }, fontWeight: 700, lineHeight: 1.45, textWrap: 'balance', color: design.navy }}>{label}</Typography>
        </Stack>;
      })}
    </Box>
  </HomeSection>;
}
