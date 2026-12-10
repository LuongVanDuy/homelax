import type { Theme } from '@mui/material/styles';
import { appearanceDevices, parseAppearanceCss, youtubeReviewId, type AppearanceDevice, type ResponsiveTextSettings, type ReviewVideo } from '@tinyhouse/contracts';

export type DeviceText = ResponsiveTextSettings[keyof ResponsiveTextSettings];

function deviceMedia(theme: Theme, device: AppearanceDevice) {
  if (device === 'mobile') return theme.breakpoints.down('sm');
  if (device === 'tablet') return theme.breakpoints.between('sm', 'lg');
  return theme.breakpoints.up('lg');
}

export const deviceTextSx = (settings: DeviceText) => (theme: Theme) =>
  Object.fromEntries(appearanceDevices.flatMap(device => {
    const settingsCss = settings?.[device]?.css;
    const css = settingsCss && parseAppearanceCss(settingsCss);
    return css ? [[deviceMedia(theme, device), css]] : [];
  }));

export function reviewCover({ cover, url }: Pick<ReviewVideo, 'cover' | 'url'>) {
  const youtubeId = youtubeReviewId(url);
  return cover || (youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : '');
}
