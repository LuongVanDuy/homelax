import { z } from 'zod';

export const siteCssDevices = ['all', 'desktop', 'tablet', 'mobile'] as const;
export type SiteCssDevice = typeof siteCssDevices[number];
export const MAX_SITE_CSS_LENGTH = 20_000;

const BLOCKED: ReadonlyArray<[RegExp, string]> = [
  [/[<\\]/, 'Không dùng ký tự < hoặc \\ trong CSS.'],
  [/@(?!media\b|supports\b|keyframes\b)[a-z-]+/i, 'Chỉ dùng được @media, @supports và @keyframes.'],
  [/https?:|\/\/|javascript:|data:/i, 'Không dùng liên kết ngoài. Tải ảnh lên rồi dùng đường dẫn /uploads/…'],
  [/expression\s*\(|behavior\s*:|-moz-binding|image-set\s*\(|\bsrc\s*\(/i, 'CSS có thuộc tính không được hỗ trợ.'],
];

/**
 * Staff CSS is published to every visitor, so it may restyle the page but never load anything from another
 * site, and its braces must balance so it cannot escape the media query that wraps it.
 */
export function siteCssProblem(source: string): string | null {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  if (css.includes('/*') || css.includes('*/')) return 'Chú thích /* … */ chưa được đóng.';
  for (const [pattern, message] of BLOCKED) if (pattern.test(css)) return message;
  for (const match of css.matchAll(/url\s*\(\s*([^)]*)\)/gi)) {
    const path = match[1].trim().replace(/^(['"])(.*)\1$/, '$2');
    if (!/^\/(?:uploads|images)\/[\w./%-]+$/.test(path) || path.includes('..')) return 'Ảnh nền phải nằm trong /uploads/ hoặc /images/.';
  }
  let depth = 0;
  let quote = '';
  for (const character of css) {
    if (quote) {
      if (character === '\n') return 'Có dấu nháy chưa đóng.';
      if (character === quote) quote = '';
    } else if (character === '"' || character === "'") quote = character;
    else if (character === '{') depth += 1;
    else if (character === '}' && --depth < 0) return 'Thừa dấu } trong CSS.';
  }
  if (quote) return 'Có dấu nháy chưa đóng.';
  if (depth) return 'Thiếu dấu } để đóng khối CSS.';
  if (css.slice(css.lastIndexOf('}') + 1).trim()) return 'Mỗi đoạn cần dạng: vùng { thuộc-tính: giá trị; }';
  return null;
}

const deviceCss = z.string().trim().max(MAX_SITE_CSS_LENGTH, 'CSS quá dài.').superRefine((value, context) => {
  const message = siteCssProblem(value);
  if (message) context.addIssue({ code: 'custom', message });
});
export const siteCssSchema = z.object({ all: deviceCss, desktop: deviceCss, tablet: deviceCss, mobile: deviceCss }).strict();
export type SiteCss = z.infer<typeof siteCssSchema>;
export const EMPTY_SITE_CSS: SiteCss = { all: '', desktop: '', tablet: '', mobile: '' };

const MEDIA: Record<Exclude<SiteCssDevice, 'all'>, string> = {
  desktop: '(min-width: 1024px)', tablet: '(min-width: 640px) and (max-width: 1023.95px)', mobile: '(max-width: 639.95px)',
};

/** Invalid parts are skipped, so one bad draft never takes the others down. */
export function buildSiteCss(settings: SiteCss) {
  return siteCssDevices.flatMap((device) => {
    const css = settings[device].trim();
    if (!css || siteCssProblem(css)) return [];
    return [device === 'all' ? css : `@media ${MEDIA[device]} {\n${css}\n}`];
  }).join('\n');
}
