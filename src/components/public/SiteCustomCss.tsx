import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { buildSiteCss, EMPTY_SITE_CSS, siteCssSchema, type SiteCss } from '@tinyhouse/contracts';
import { readWebsiteAppearance, websiteAppearanceKey } from '../../features/home/api/websiteAppearance';
import { CSS_DRAFT_KEY, isCssPreviewWindow } from './siteCssPreview';

function readDraft(): SiteCss {
  try {
    const parsed = siteCssSchema.partial().safeParse(JSON.parse(localStorage.getItem(CSS_DRAFT_KEY) || '{}'));
    return { ...EMPTY_SITE_CSS, ...(parsed.success ? parsed.data : {}) };
  } catch { return EMPTY_SITE_CSS; }
}

/** Published staff CSS for public pages only; the preview window follows the unsaved draft instead. */
export function SiteCustomCss() {
  const [preview] = useState(isCssPreviewWindow);
  const [draft, setDraft] = useState<SiteCss>(() => preview ? readDraft() : EMPTY_SITE_CSS);
  const appearance = useQuery({ queryKey: websiteAppearanceKey, queryFn: () => readWebsiteAppearance() });
  useEffect(() => {
    if (!preview) return undefined;
    const update = (event: StorageEvent) => { if (event.key === CSS_DRAFT_KEY) setDraft(readDraft()); };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [preview]);
  const css = buildSiteCss(preview ? draft : appearance.data?.siteCss ?? EMPTY_SITE_CSS);
  return css ? <style data-site-css="">{css}</style> : null;
}
