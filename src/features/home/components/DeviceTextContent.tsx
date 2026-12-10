import type { ReactNode } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import type { DeviceText } from '../homeAppearance';

export function DeviceTextContent({ settings, children }: { settings?: DeviceText; children: ReactNode }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const desktop = useMediaQuery(theme.breakpoints.up('lg'));
  const text = settings?.[mobile ? 'mobile' : desktop ? 'desktop' : 'tablet']?.text;
  return text ? <span style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</span> : <>{children}</>;
}
