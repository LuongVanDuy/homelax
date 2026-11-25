import { useQuery } from '@tanstack/react-query';
import { homeBannerKey, readHomeBanner } from '../api/homeBanner';
import { useEffect } from 'react';
import { Box, ThemeProvider } from '@mui/material';
import { loadGoogleTagManager } from '../../../lib/analytics';
import { homeDesign as design, homeTheme } from '../homeDesign';
import { HomeHero } from '../../../components/public/HomeHero';
import { HomeAbout } from '../components/HomeAbout';
import { HomeWhyChoose } from '../components/HomeWhyChoose';
import { HomePress } from '../components/HomePress';
import { HomeKocVideos } from '../components/HomeKocVideos';
import { HomeAvailableBuildings } from '../components/HomeAvailableBuildings';
import { HomeImpact } from '../components/HomeImpactAndPartnership';
import { HomeConnect } from '../components/HomeConsultation';
import { useHomeBuildingsQuery } from '../api/homeBuildings';

// Section tones alternate surface → canvas down the page; the navy footer closes it.
export default function HomePage() {
  const homeBuildingsQuery = useHomeBuildingsQuery();
  const banner = useQuery({ queryKey: homeBannerKey, queryFn: readHomeBanner });
  // Client's Google Tag Manager container, requested for the Home page (2026-11-21).
  useEffect(() => { loadGoogleTagManager(); }, []);

  return (
    <ThemeProvider theme={homeTheme}><Box sx={{ bgcolor: design.surface, color: design.navy,
      '& .MuiButton-root': { fontSize: '.875rem', minHeight: 44 },
      // MUI scales a floating label to 75%; retain a rendered minimum of 14px.
      '& .MuiInputLabel-root': { fontSize: '1.166667rem' },
      '& .MuiOutlinedInput-notchedOutline legend': { fontSize: '.875rem' },
      '& :is(a,button):focus-visible': { outline: `3px solid ${design.accent}`, outlineOffset: 3 },
      '@media (prefers-reduced-motion: reduce)': { '& *, & *::before, & *::after': { animation: 'none !important', transition: 'none !important' } },
    }}>
      <HomeHero imageSrc={banner.data?.image || '/images/home-hero-bedroom.png'}><HomeImpact /></HomeHero>
      <HomeAbout />
      <HomeWhyChoose />
      <HomePress />
      <HomeKocVideos />
      <HomeAvailableBuildings query={homeBuildingsQuery} />
      <HomeConnect />
    </Box></ThemeProvider>
  );
}
