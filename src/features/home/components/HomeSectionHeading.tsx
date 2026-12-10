import { useEffect, useRef, type ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { PublicContainer } from '../../../components/public';
import { homeDesign as design } from '../homeDesign';
import { deviceTextSx, type DeviceText } from '../homeAppearance';
import { DeviceTextContent } from './DeviceTextContent';

export type HomeSectionTone = 'surface' | 'canvas' | 'navy';

const toneColor: Record<HomeSectionTone, string> = { surface: design.surface, canvas: design.canvas, navy: design.navy };

/** One band per Home section: same vertical rhythm and container; tones alternate surface/canvas down the page. */
export function HomeSection({ tone, children, labelledBy, label }: {
  tone: HomeSectionTone; children: ReactNode; labelledBy?: string; label?: string;
}) {
  const ref = useReveal<HTMLDivElement>();
  return <Box component="section" aria-labelledby={labelledBy} aria-label={label}
    sx={{ bgcolor: toneColor[tone], color: tone === 'navy' ? '#FFF' : design.navy, py: design.sectionPadding }}>
    <Box ref={ref} sx={{
      transition: `opacity .8s ${design.ease}, transform .8s ${design.ease}`,
      '&[data-reveal="pending"]': { opacity: 0, transform: 'translateY(28px)' },
    }}><PublicContainer>{children}</PublicContainer></Box>
  </Box>;
}

/**
 * Fades a section up the first time it scrolls into view. Content already on screen at mount,
 * browsers without IntersectionObserver, and reduced-motion visitors see it immediately; the
 * hidden state is only applied from an effect, so server markup and tests always contain it.
 */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * .9) return;
    element.dataset.reveal = 'pending';
    const show = () => {
      element.dataset.reveal = 'shown';
      observer.disconnect();
      window.removeEventListener('scroll', check);
    };
    // Scroll check backs up the observer so a section can never stay hidden once on screen.
    const check = () => { if (element.getBoundingClientRect().top < window.innerHeight * .88) show(); };
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) show(); }, { rootMargin: '0px 0px -12% 0px' });
    observer.observe(element);
    window.addEventListener('scroll', check, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener('scroll', check); delete element.dataset.reveal; };
  }, []);
  return ref;
}

export function HomeSectionHeading({ title, eyebrow, description, id, dark = false, align = 'left', balance = false, titleSettings }: {
  title: string; eyebrow: string; description?: string; id?: string; dark?: boolean; align?: 'left' | 'center'; balance?: boolean; titleSettings?: DeviceText;
}) {
  const center = align === 'center';
  return <Box sx={{ minWidth: 0, textAlign: align, ...(center && { maxWidth: 720, mx: 'auto' }) }}>
    <Typography sx={{ ...design.eyebrow, color: design.accent, mb: .75 }}>{eyebrow}</Typography>
    <Typography component="h2" id={id} sx={[{ ...design.heading, color: dark ? '#FFF' : design.navy,
      ...(balance && { textWrap: 'balance' }),
    }, deviceTextSx(titleSettings)]}><DeviceTextContent settings={titleSettings}>{title}</DeviceTextContent></Typography>
    {description && <Typography sx={{ ...design.body, color: dark ? '#CAD3DF' : design.muted, mt: 1, ...(center ? { textWrap: 'balance' } : { maxWidth: 640 }) }}>{description}</Typography>}
  </Box>;
}
