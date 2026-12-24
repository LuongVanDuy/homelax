import { ROBOTS_INDEX, ROBOTS_NOINDEX, type WebsiteAppearance } from '@tinyhouse/contracts';

export type PageSettings = { appearance: WebsiteAppearance; banner: { image: string | null } };

/** Search tags in the HTML itself: exactly one robots tag, and one canonical unless the page must stay unlisted. */
export function embedPageSeo(html: string, canonicalUrl: string | null) {
  const canonical = canonicalUrl ? `<link rel="canonical" href="${canonicalUrl.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}" />` : '';
  return html.replace('</head>', () => `${canonical}<meta name="robots" content="${canonicalUrl ? ROBOTS_INDEX : ROBOTS_NOINDEX}" /></head>`);
}

/** Puts saved website settings in the page itself, so the first paint already uses them. */
export function embedPageSettings(html: string, settings: PageSettings) {
  // "<" is escaped because staff text must never be able to close the script element.
  const json = JSON.stringify(settings).replaceAll('<', '\\u003c');
  return html.replace('</head>', () => `<script type="application/json" id="page-settings">${json}</script></head>`);
}
