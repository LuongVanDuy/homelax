import { createTheme } from '@mui/material/styles';
import { appTheme } from '../../app/theme/appTheme';
import { homeDesign } from '../home/homeDesign';

/** Client feedback for this page: dark blue text and a true orange instead of the shared amber primary. */
export const landlordDesign = { ...homeDesign, accent: '#E8620F', navy: '#1A3D7C' } as const;

export const landlordTheme = createTheme(appTheme, {
  palette: {
    primary: { main: landlordDesign.accent, dark: '#C9520A', light: '#F2873F', contrastText: '#FFF' },
    secondary: { main: landlordDesign.navy, contrastText: '#FFF' },
    text: { primary: landlordDesign.navy },
  },
});
