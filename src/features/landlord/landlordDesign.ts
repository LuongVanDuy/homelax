import { createTheme } from '@mui/material/styles';
import { appTheme } from '../../app/theme/appTheme';
import { designTokens } from '../../app/theme/tokens';
import { homeDesign } from '../home/homeDesign';

/**
 * Client feedback for this page: a true orange instead of the shared amber primary, and one navy for text and dark
 * bands that matches the site footer (06/11: #1A3D7C read too blue, #0A0F1A too black).
 */
export const landlordDesign = { ...homeDesign, accent: '#E8620F', navy: designTokens.colors.navy[900], navyRaised: designTokens.colors.navy[800] } as const;

export const landlordTheme = createTheme(appTheme, {
  palette: {
    primary: { main: landlordDesign.accent, dark: '#C9520A', light: '#F2873F', contrastText: '#FFF' },
    secondary: { main: landlordDesign.navy, contrastText: '#FFF' },
    text: { primary: landlordDesign.navy },
  },
});
