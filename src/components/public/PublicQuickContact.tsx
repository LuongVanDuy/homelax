import { Box, ButtonBase } from '@mui/material';
import { Phone } from 'lucide-react';
import { useLocation } from 'react-router';
import { publicBrand } from '../../app/theme/publicBrand';
import { publicSite } from './publicSite';
import { handleZaloClick } from './ZaloChooser';

const ease = 'cubic-bezier(.2,.7,.2,1)';

/**
 * Floating quick-contact dock: one frosted pill holding the hotline and Zalo buttons.
 * Labels slide out on hover/focus (pointer devices); touch shows the icons only.
 */
export function PublicQuickContact() {
  const { pathname } = useLocation();
  // Detail pages with a fixed mobile action bar: lift the dock above it.
  const roomDetail = pathname.startsWith('/phong/') || /^\/gian-hang\/[^/]+/.test(pathname);
  return <Box component="nav" aria-label="Liên hệ nhanh" sx={{
    position: 'fixed', right: { xs: 14, md: 24 }, bottom: { xs: `calc(${roomDetail ? 100 : 20}px + env(safe-area-inset-bottom, 0px))`, lg: 'calc(24px + env(safe-area-inset-bottom, 0px))' },
    zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 1, p: .75, borderRadius: 999,
    bgcolor: 'rgba(255,255,255,.82)', backdropFilter: 'blur(14px) saturate(160%)',
    border: '1px solid rgba(255,255,255,.9)', boxShadow: '0 1px 2px rgba(16,29,48,.06), 0 18px 40px -12px rgba(16,29,48,.35)',
    fontFamily: theme => theme.typography.fontFamily,
    '@keyframes contact-pulse': {
      '0%': { transform: 'scale(1)', opacity: .55 },
      '70%, 100%': { transform: 'scale(1.55)', opacity: 0 },
    },
    '@keyframes contact-wave': {
      '0%, 8%, 20%, 100%': { transform: 'rotate(0deg)' },
      '11%, 17%': { transform: 'rotate(-14deg)' },
      '14%': { transform: 'rotate(14deg)' },
    },
    '& .contact-link': { position: 'relative', width: { xs: 50, md: 54 }, height: { xs: 50, md: 54 }, borderRadius: '50%', textDecoration: 'none' },
    '& .contact-icon': {
      position: 'relative', display: 'grid', placeItems: 'center', width: '100%', height: '100%', borderRadius: '50%',
      transition: `transform .3s ${ease}, box-shadow .3s ${ease}`,
    },
    '& .contact-phone .contact-icon': {
      color: '#FFF', background: `linear-gradient(145deg, #FFB547 0%, ${publicBrand.orange} 55%, #D9730A 100%)`,
      boxShadow: '0 8px 18px -6px rgba(232,146,10,.65), inset 0 1px 0 rgba(255,255,255,.35)',
      '&::before, &::after': { content: '""', position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${publicBrand.orange}`, animation: 'contact-pulse 2.6s ease-out infinite', pointerEvents: 'none' },
      '&::after': { animationDelay: '1.3s' },
    },
    '& .contact-phone svg': { animation: 'contact-wave 4s ease-in-out infinite' },
    '& .contact-zalo .contact-icon': { bgcolor: '#FFF', boxShadow: '0 8px 18px -8px rgba(0,104,255,.55)' },
    '& .contact-label': {
      position: 'absolute', right: 'calc(100% + 14px)', top: '50%', display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: .75,
      whiteSpace: 'nowrap', px: 1.75, py: 1, borderRadius: 999, bgcolor: '#FFF', color: '#0F172A', border: '1px solid rgba(15,23,42,.08)',
      fontSize: 13, fontWeight: 700, lineHeight: 1.2, letterSpacing: '.01em',
      boxShadow: '0 12px 28px -10px rgba(16,29,48,.45)', pointerEvents: 'none',
      opacity: 0, transform: 'translate(8px, -50%)', transition: `opacity .25s ${ease}, transform .25s ${ease}`,
      '&::after': { content: '""', position: 'absolute', right: -5, top: '50%', width: 10, height: 10, bgcolor: '#FFF', transform: 'translateY(-50%) rotate(45deg)', borderRadius: '2px' },
    },
    '& .contact-label small': { fontSize: 12, fontWeight: 600, color: publicBrand.orange },
    '@media (hover: hover)': {
      '& .contact-link:hover .contact-icon': { transform: 'translateY(-2px) scale(1.06)' },
      '& .contact-link:hover .contact-label': { opacity: 1, transform: 'translate(0, -50%)' },
    },
    '& .contact-link.Mui-focusVisible': { outline: `3px solid ${publicBrand.orange}`, outlineOffset: 3 },
    '& .contact-link.Mui-focusVisible .contact-label': { opacity: 1, transform: 'translate(0, -50%)' },
    '@media (prefers-reduced-motion: reduce)': {
      '& *, & *::before, & *::after': { animation: 'none !important', transition: 'none !important' },
    },
  }}>
    <ButtonBase component="a" className="contact-link contact-phone" href={`tel:${publicSite.phone}`} aria-label={`Gọi Hotline ${publicSite.phone}`}>
      <Box component="span" className="contact-icon"><Phone size={22} strokeWidth={2.2} aria-hidden="true" /></Box>
      <Box component="span" className="contact-label" aria-hidden="true">Hotline <small>{publicSite.phone}</small></Box>
    </ButtonBase>
    <ButtonBase component="a" className="contact-link contact-zalo" href={publicSite.zaloUrl} target="_blank" rel="noopener noreferrer" aria-label="Tư vấn qua Zalo" onClick={handleZaloClick}>
      <Box component="span" className="contact-icon"><Box component="img" src="/brands/zalo-app.svg" alt="" aria-hidden="true" sx={{ width: '100%', height: '100%', borderRadius: '50%' }} /></Box>
      <Box component="span" className="contact-label" aria-hidden="true">Chat Zalo <small>tư vấn nhanh</small></Box>
    </ButtonBase>
  </Box>;
}
