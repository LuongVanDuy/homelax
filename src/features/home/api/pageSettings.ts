import { homeBannerSchema, websiteAppearanceSchema } from '@tinyhouse/contracts';

function embedded(): Record<string, unknown> {
  try {
    return JSON.parse(document.getElementById('page-settings')?.textContent || '{}');
  } catch { return {}; }
}

const loadedAt = Date.now();
const settings = typeof document === 'undefined' ? {} : embedded();
const appearance = websiteAppearanceSchema.safeParse(settings.appearance);
const banner = homeBannerSchema.safeParse(settings.banner);

/** Settings the server placed in the page. Without them (local dev) the queries simply load as usual. */
export const initialAppearance = appearance.success ? { initialData: appearance.data, initialDataUpdatedAt: loadedAt } : {};
export const initialBanner = banner.success ? { initialData: banner.data, initialDataUpdatedAt: loadedAt } : {};
