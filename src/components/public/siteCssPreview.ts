import type { SiteCss, SiteCssDevice } from '@tinyhouse/contracts';

export const CSS_DRAFT_KEY = 'homelax:site-css-draft';
const WINDOW_NAME = 'homelax-css-preview';
const SIZES: Record<SiteCssDevice, [number, number]> = { all: [1280, 860], desktop: [1280, 860], tablet: [820, 1000], mobile: [390, 844] };

export function isCssPreviewWindow() {
  return typeof window !== 'undefined' && window.name.startsWith(WINDOW_NAME);
}

export function publishCssDraft(css: SiteCss) {
  try { localStorage.setItem(CSS_DRAFT_KEY, JSON.stringify(css)); } catch { /* Preview is optional; saving still works. */ }
}

/** A real window of the device's width, so media queries behave exactly as they will for visitors. */
export function openCssPreview(device: SiteCssDevice, path: string) {
  const [width, height] = SIZES[device];
  return window.open(path, `${WINDOW_NAME}-${device}`, `popup,width=${width},height=${height}`);
}
