import { homeDesign as design } from '../homeDesign';
import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { BedDouble, House, UsersRound } from 'lucide-react';

export const metricIcons = [House, BedDouble, UsersRound];

/** Counts up from 0 once the element scrolls into view; shows the final value under reduced motion. */
export function useMetricCount(value: string, index: number) {
  const target = Number.parseInt(value, 10);
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(target);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!element || motion.matches || !('IntersectionObserver' in window)) return;
    let frame = 0;
    let start: number | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setEntered(true);
      setCount(0);
      const tick = (now: number) => {
        start ??= now;
        const progress = Math.min(1, Math.max(0, (now - start - index * 120) / 1200));
        setCount(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    observer.observe(element);
    const stopMotion = () => {
      if (motion.matches) {
        observer.disconnect();
        cancelAnimationFrame(frame);
        setCount(target);
        setEntered(false);
      }
    };
    motion.addEventListener('change', stopMotion);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', stopMotion);
    };
  }, [index, target]);

  return { ref, count, entered };
}

export function AnimatedMetric({ value, label, index }: { value: string; label: string; index: number }) {
  const { ref, count, entered } = useMetricCount(value, index);
  const Icon = metricIcons[index] || House;

  return <Box ref={ref} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 1, px: 1,
    borderLeft: index ? `1px solid ${design.border}` : 'none',
    '@keyframes metricEnter': { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
    animation: entered ? `metricEnter 600ms ease-out ${index * 120}ms both` : 'none',
  }}>
    <Typography component="dt" sx={{ fontSize: { xs: '.8125rem', sm: '.875rem' }, color: design.muted, mt: .5, order: 2, textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}>{label}</Typography>
    <Typography component="dd" aria-label={value} sx={{ m: 0, fontSize: { xs: '1.625rem', sm: '2.25rem', md: '2.5rem' }, lineHeight: 1.15, fontWeight: 700, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', color: design.navy }}>
      <Box sx={{ ...design.iconBadge, display: 'flex', width: 44, height: 44, mx: 'auto', mb: 1.25, bgcolor: '#FEF3E2', color: design.accent }}><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></Box>
      <Box component="span" aria-hidden="true">{count}<Box component="span" sx={{ color: design.accent, ml: .25 }}>+</Box></Box>
    </Typography>
  </Box>;
}
