import { z } from 'zod';
import { siteCssSchema } from './site-css.js';

function httpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url : null;
  } catch {
    return null;
  }
}

export function youtubeReviewId(value: string) {
  const url = httpsUrl(value);
  if (!url) return null;
  let id: string | null = null;
  if (url.hostname === 'youtu.be') id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? null;
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/shorts\/([^/]+)\/?$/)?.[1] ?? null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

function isReviewVideoUrl(value: string) {
  const url = httpsUrl(value);
  if (!url) return false;
  if (youtubeReviewId(value)) return true;
  if (['vt.tiktok.com', 'vm.tiktok.com'].includes(url.hostname)) return /^\/[a-z0-9]+\/?$/i.test(url.pathname);
  return ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(url.hostname)
    && /^\/(?:@[a-z0-9_.]+\/video\/\d+|t\/[a-z0-9]+)\/?$/i.test(url.pathname);
}

export const MAX_REVIEW_VIDEOS = 20;
export const reviewVideoSchema = z.object({
  url: z.string().trim().max(600).refine(isReviewVideoUrl, 'Dán liên kết video TikTok hoặc YouTube hợp lệ.'),
  title: z.string().trim().min(1, 'Nhập tiêu đề video.').max(140),
  creator: z.string().trim().max(100),
  cover: z.string().trim().max(600).refine(value =>
    !value || /^\/uploads\/[\w.-]+\.(?:jpe?g|png|webp|gif|avif)$/i.test(value) || Boolean(httpsUrl(value)),
  'Dùng ảnh đã tải lên hoặc liên kết ảnh HTTPS.'),
  enabled: z.boolean(),
}).strict();

export const reviewVideosSchema = z.array(reviewVideoSchema).max(MAX_REVIEW_VIDEOS)
  .refine(items => new Set(items.map(item => item.url)).size === items.length, 'Danh sách có liên kết video trùng nhau.');

export const responsiveTextTargets = ['heroTitle', 'purposeTitle', 'supportTitle', 'supportDescription'] as const;
export const appearanceDevices = ['desktop', 'tablet', 'mobile'] as const;
export type ResponsiveTextTarget = typeof responsiveTextTargets[number];
export type AppearanceDevice = typeof appearanceDevices[number];
export const MAX_APPEARANCE_CSS_LENGTH = 2000;

const LENGTH = /^-?(?:\d+|\d*\.\d+)(px|em|rem|%|vw)$/;
const LIMITS: Record<string, number> = { px: 1200, em: 20, rem: 20, '%': 100, vw: 100 };
const length = (min = 0, max?: number) => (value: string) => {
  if (value === '0') return min <= 0;
  const unit = LENGTH.exec(value)?.[1];
  const number = Number.parseFloat(value);
  return Boolean(unit) && number >= (unit === 'px' ? min : Math.min(min, 0)) && number <= (unit === 'px' && max ? max : LIMITS[unit!]);
};
const words = (...allowed: string[]) => (value: string) => allowed.includes(value);
const either = (...checks: ((value: string) => boolean)[]) => (value: string) => checks.some(check => check(value));
const sides = (check: (value: string) => boolean) => (value: string) => {
  const parts = value.split(/\s+/);
  return parts.length <= 4 && parts.every(check);
};
const color = (value: string) => /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(value)
  || /^(?:rgb|hsl)a?\([\d\s.,%/]+\)$/.test(value)
  || words('white', 'black', 'red', 'orange', 'gold', 'yellow', 'green', 'blue', 'navy', 'purple', 'gray', 'transparent', 'currentcolor', 'inherit')(value);
const shadow = (value: string) => value === 'none' || (/^(?:-?[\d.]+(?:px)?\s+){2}(?:[\d.]+(?:px)?\s+)?/.test(value)
  && color(value.replace(/^(?:-?[\d.]+(?:px)?\s+){2}(?:[\d.]+(?:px)?\s+)?/, '')));
const spacing = sides(length(0, 200));
const offset = sides(either(length(-200, 200), words('auto')));
const box = Object.fromEntries(['top', 'right', 'bottom', 'left'].flatMap(side => [[`padding-${side}`, spacing], [`margin-${side}`, offset]]));

const rules: Record<string, (value: string) => boolean> = {
  'font-size': length(10, 160),
  'line-height': either(value => /^\d+(?:\.\d+)?$/.test(value) && Number(value) >= 0.8 && Number(value) <= 3, length(10, 240)),
  'font-weight': value => /^(normal|bold|[1-9]00)$/.test(value),
  'font-style': words('normal', 'italic'),
  'letter-spacing': either(words('normal'), length(-10, 30)),
  'word-spacing': either(words('normal'), length(-10, 60)),
  'text-align': words('left', 'center', 'right', 'justify'),
  'text-wrap': words('wrap', 'balance', 'pretty', 'nowrap'),
  'white-space': words('normal', 'nowrap', 'pre-line'),
  'text-transform': words('none', 'uppercase', 'lowercase', 'capitalize'),
  'text-decoration': words('none', 'underline', 'line-through'),
  'text-indent': length(-200, 200),
  'text-shadow': shadow,
  'overflow-wrap': words('normal', 'anywhere', 'break-word'),
  color,
  'background-color': color,
  opacity: value => /^(?:0(?:\.\d+)?|1)$/.test(value),
  'max-width': either(words('none', 'fit-content'), length(40)),
  'border-radius': sides(length(0, 200)),
  display: words('none', 'block', 'inline-block'),
  padding: spacing,
  margin: offset,
  ...box,
};
export const appearanceCssProperties = Object.keys(rules);

/** Names the first line that cannot be used, so staff know exactly what to correct. */
export function appearanceCssProblem(css: string): string | null {
  for (const line of css.split(';')) {
    if (!line.trim()) continue;
    const match = /^\s*([a-z-]+)\s*:\s*([^:]+?)\s*$/i.exec(line);
    if (!match) return `Dòng “${line.trim().slice(0, 40)}” cần dạng thuộc-tính: giá trị;`;
    const property = match[1].toLowerCase();
    if (!Object.hasOwn(rules, property)) return `Chưa hỗ trợ thuộc tính “${property}” ở đây. Dùng tab CSS toàn website.`;
    if (!rules[property](match[2].toLowerCase())) return `Giá trị “${match[2]}” chưa đúng cho ${property}.`;
  }
  return null;
}

export function parseAppearanceCss(css: string) {
  if (appearanceCssProblem(css)) return null;
  const result: Record<string, string> = {};
  for (const line of css.split(';')) {
    const [property, value] = line.split(':').map(part => part.trim().toLowerCase());
    if (property) result[property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value;
  }
  return result;
}

export const responsiveTextStyleSchema = z.object({
  text: z.string().trim().max(280).refine(value => value.split(/\r?\n/).length <= 6, 'Dùng tối đa 6 dòng.'),
  css: z.string().trim().max(MAX_APPEARANCE_CSS_LENGTH)
    .superRefine((value, context) => {
      const message = appearanceCssProblem(value);
      if (message) context.addIssue({ code: 'custom', message });
    }),
}).strict();
export const responsiveTextSettingsSchema = z.partialRecord(
  z.enum(responsiveTextTargets),
  z.partialRecord(z.enum(appearanceDevices), responsiveTextStyleSchema),
);

export const websiteAppearanceSchema = z.object({
  homeReviewVideos: reviewVideosSchema.nullable(),
  responsiveText: responsiveTextSettingsSchema,
  siteCss: siteCssSchema,
}).strict();

export type WebsiteAppearance = z.infer<typeof websiteAppearanceSchema>;
export type ReviewVideo = z.infer<typeof reviewVideoSchema>;
export type ResponsiveTextStyle = z.infer<typeof responsiveTextStyleSchema>;
export type ResponsiveTextSettings = z.infer<typeof responsiveTextSettingsSchema>;
