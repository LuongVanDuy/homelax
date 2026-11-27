import { z } from 'zod';
import { websiteScriptSlotsSchema, websiteSnippetEntries, type WebsiteScriptSlot } from './website-tracking-snippets.js';

export * from './website-tracking-snippets.js';

export const MAX_GOOGLE_ADS_CONVERSIONS = 50;

export const websiteTrackingSchema = z.object({
  gtmId: z.string().trim().max(32).regex(/^GTM-[A-Z0-9]+$/, 'Nhập mã vùng chứa theo dạng GTM-XXXXXXX.').nullable(),
  conversions: z.array(z.object({
    sendTo: z.string().trim().max(150).regex(/^AW-\d+\/[A-Za-z0-9_-]+$/, 'Nhập giá trị send_to theo dạng AW-123456789/NhanChuyenDoi.'),
    value: z.number().min(0, 'Giá trị phải từ 0 trở lên.').max(Number.MAX_SAFE_INTEGER),
    currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Nhập mã tiền tệ gồm 3 chữ cái.'),
  }).strict()).max(MAX_GOOGLE_ADS_CONVERSIONS),
  scriptSlots: websiteScriptSlotsSchema.optional(),
}).strict().superRefine(({ gtmId, conversions, scriptSlots }, context) => {
  let hasPastedContainer = false;
  const destinations = new Set<string>();
  conversions.forEach(({ sendTo }, index) => {
    if (destinations.has(sendTo)) {
      context.addIssue({ code: 'custom', path: ['conversions', index, 'sendTo'], message: 'Mã chuyển đổi này đã có trong danh sách.' });
    }
    destinations.add(sendTo);
  });
  for (const { slot, snippets } of websiteSnippetEntries(scriptSlots)) {
    if (!snippets?.length) {
      context.addIssue({ code: 'custom', path: ['scriptSlots', slot], message: 'Dán đoạn cài GTM hoặc đoạn chuyển đổi Google Ads theo mẫu được hỗ trợ.' });
      continue;
    }
    for (const snippet of snippets) {
      if ('gtmId' in snippet) {
        if (hasPastedContainer) context.addIssue({ code: 'custom', path: ['scriptSlots', slot], message: 'Chỉ đặt đoạn cài GTM tại một vị trí.' });
        hasPastedContainer = true;
      } else {
        destinations.add(snippet.conversion.sendTo);
        if (destinations.size > MAX_GOOGLE_ADS_CONVERSIONS) {
          context.addIssue({ code: 'custom', path: ['scriptSlots', slot], message: 'Đã vượt giới hạn mã chuyển đổi.' });
          break;
        }
      }
    }
  }
  if (!gtmId && !hasPastedContainer && destinations.size) {
    context.addIssue({ code: 'custom', path: ['gtmId'], message: 'Nhập mã GTM hoặc dán đoạn cài GTM để dùng các mã chuyển đổi.' });
  }
});

export type WebsiteTrackingSettings = z.infer<typeof websiteTrackingSchema>;

export function resolveWebsiteTracking(settings: WebsiteTrackingSettings) {
  let gtm: { id: string; slot: WebsiteScriptSlot } | null = settings.gtmId ? { id: settings.gtmId, slot: 'header' } : null;
  const conversions = new Map(settings.conversions.map(conversion => [conversion.sendTo, conversion]));
  for (const { slot, snippets } of websiteSnippetEntries(settings.scriptSlots)) {
    for (const snippet of snippets ?? []) {
      if ('gtmId' in snippet) gtm = { id: snippet.gtmId, slot };
      else if (!conversions.has(snippet.conversion.sendTo)) conversions.set(snippet.conversion.sendTo, snippet.conversion);
    }
  }
  return { gtm, conversions: [...conversions.values()] };
}
