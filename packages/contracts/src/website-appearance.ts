import { z } from 'zod';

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
export const MAX_APPEARANCE_CSS_LENGTH = 500;

const px = (min: number, max: number) => (value: string) =>
  /^-?\d+(?:\.\d+)?px$/.test(value) && Number.parseFloat(value) >= min && Number.parseFloat(value) <= max;
const rules: Record<string, (value: string) => boolean> = {
  'font-size': px(12, 64),
  'line-height': value => /^\d+(?:\.\d+)?$/.test(value) && Number(value) >= 1 && Number(value) <= 2.5,
  'font-weight': value => /^(normal|bold|[1-9]00)$/.test(value),
  'letter-spacing': value => value === 'normal' || px(-3, 8)(value),
  'text-align': value => /^(left|center|right)$/.test(value),
  'text-wrap': value => /^(wrap|balance|pretty)$/.test(value),
  'text-transform': value => /^(none|uppercase|lowercase|capitalize)$/.test(value),
  'overflow-wrap': value => /^(normal|anywhere|break-word)$/.test(value),
};

export function parseAppearanceCss(css: string) {
  const result: Record<string, string> = {};
  for (const line of css.split(';')) {
    if (!line.trim()) continue;
    const match = /^\s*([a-z-]+)\s*:\s*([^:]+?)\s*$/i.exec(line);
    if (!match) return null;
    const property = match[1].toLowerCase();
    const value = match[2].toLowerCase();
    if (!Object.hasOwn(rules, property) || !rules[property](value)) return null;
    result[property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value;
  }
  return result;
}

export const responsiveTextStyleSchema = z.object({
  text: z.string().trim().max(280).refine(value => value.split(/\r?\n/).length <= 6, 'Dùng tối đa 6 dòng.'),
  css: z.string().trim().max(MAX_APPEARANCE_CSS_LENGTH)
    .refine(value => parseAppearanceCss(value) !== null, 'Kiểm tra thuộc tính CSS, giá trị và dấu chấm phẩy.'),
}).strict();
export const responsiveTextSettingsSchema = z.partialRecord(
  z.enum(responsiveTextTargets),
  z.partialRecord(z.enum(appearanceDevices), responsiveTextStyleSchema),
);

export const websiteAppearanceSchema = z.object({
  homeReviewVideos: reviewVideosSchema.nullable(),
  responsiveText: responsiveTextSettingsSchema,
}).strict();

export type ReviewVideo = z.infer<typeof reviewVideoSchema>;
export type ResponsiveTextStyle = z.infer<typeof responsiveTextStyleSchema>;
export type ResponsiveTextSettings = z.infer<typeof responsiveTextSettingsSchema>;
