import { createTheme } from '@mui/material/styles';
import { appTheme } from '../../app/theme/appTheme';
import { designTokens } from '../../app/theme/tokens';
import { publicBrand } from '../../app/theme/publicBrand';

/** Home's reference design: logo orange, navy, and a single spacing/type scale. */
export const homeDesign = {
  accent: publicBrand.orange,
  navy: designTokens.colors.navy[900],
  muted: designTokens.colors.neutral[600],
  border: designTokens.colors.neutral[200],
  canvas: designTokens.colors.neutral[50],
  surface: designTokens.colors.neutral[0],
  sectionPadding: { xs: 7, md: 10 },
  /** Space between a section heading and its content. */
  headingGap: { xs: 4, md: 5 },
  /** Space between sub-blocks inside one section. */
  blockGap: { xs: 6, md: 8 },
  /** Card surface shared by every Home card. */
  card: { bgcolor: '#FFF', border: '1px solid', borderColor: designTokens.colors.neutral[100], borderRadius: '16px', boxShadow: '0 1px 2px rgba(16,29,48,.04), 0 12px 32px -12px rgba(16,29,48,.12)' },
  /** Soft lift used on hover for interactive cards. */
  cardHover: { transform: 'translateY(-3px)', boxShadow: '0 2px 4px rgba(16,29,48,.04), 0 20px 40px -16px rgba(16,29,48,.22)' },
  /** Shared easing so every hover/entrance moves the same way. */
  ease: 'cubic-bezier(.2,.7,.2,1)',
  iconBadge: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, borderRadius: '50%' },
  gridGap: 2,
  radius: '16px',
  shadow: '0 1px 2px rgba(16,29,48,.04), 0 12px 32px -12px rgba(16,29,48,.12)',
  heading: { fontSize: { xs: '1.625rem', md: '2rem' }, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-.02em' },
  subheading: { fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.4 },
  body: { fontSize: '1rem', lineHeight: 1.7 },
  eyebrow: { fontSize: '.8125rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '.1em', textTransform: 'uppercase' },
} as const;

// Home adjusts typography and spacing; brand colors inherit the shared app theme.
export const homeTheme = createTheme(appTheme, {
  typography: { caption: { fontSize: '.875rem' }, button: { fontSize: '.875rem' } },
  components: {
    MuiSlider: { styleOverrides: { rail: { opacity: 1, backgroundColor: homeDesign.border } } },
  },
});
