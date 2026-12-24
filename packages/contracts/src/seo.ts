export const ROBOTS_INDEX = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

export const publicPagePaths = [
  '/', '/tim-phong', '/gian-hang', '/tin-tuc', '/chu-nha', '/cong-tac-vien', '/ve-chung-toi', '/lien-he',
] as const;
const policyPagePaths = ['/dieu-khoan', '/chinh-sach-bao-mat', '/quy-che-tmdt', '/giai-quyet-tranh-chap'];
const indexablePaths = new Set<string>([...publicPagePaths, ...policyPagePaths]);

export const detailSections = ['toa-nha', 'phong', 'tin-tuc', 'gian-hang'] as const;
export type DetailSection = typeof detailSections[number];

/** Public URLs are lowercase, without a trailing slash (except Home) or query string. */
export const detailPath = (section: DetailSection, key: string) => `/${section}/${encodeURIComponent(key.toLowerCase())}`;

export function parseDetailPath(pathname: string): { section: DetailSection; key: string } | null {
  const match = /^\/([^/]+)\/([^/]+)\/*$/.exec(pathname);
  const section = detailSections.find(name => name === match?.[1].toLowerCase());
  if (!match || !section) return null;
  try { return { section, key: decodeURIComponent(match[2]) }; } catch { return null; }
}

/** The page's own canonical path, or null when search engines should not list it (login, account, CMS, unknown). */
export function canonicalPath(pathname: string): string | null {
  const detail = parseDetailPath(pathname);
  if (detail) return detailPath(detail.section, detail.key);
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return indexablePaths.has(path) ? path : null;
}
