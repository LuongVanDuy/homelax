import { z } from 'zod';

export const MAX_GOOGLE_ADS_CONVERSIONS = 50;

export const websiteTrackingSchema = z.object({
  gtmId: z.string().trim().max(32).regex(/^GTM-[A-Z0-9]+$/, 'Nhập mã vùng chứa theo dạng GTM-XXXXXXX.').nullable(),
  conversions: z.array(z.object({
    sendTo: z.string().trim().max(150).regex(/^AW-\d+\/[A-Za-z0-9_-]+$/, 'Nhập giá trị send_to theo dạng AW-123456789/NhanChuyenDoi.'),
    value: z.number().min(0, 'Giá trị phải từ 0 trở lên.').max(Number.MAX_SAFE_INTEGER),
    currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Nhập mã tiền tệ gồm 3 chữ cái.'),
  }).strict()).max(MAX_GOOGLE_ADS_CONVERSIONS),
}).strict().superRefine(({ gtmId, conversions }, context) => {
  if (!gtmId && conversions.length) {
    context.addIssue({ code: 'custom', path: ['gtmId'], message: 'Nhập mã GTM để dùng các mã chuyển đổi.' });
  }
  const destinations = new Set<string>();
  conversions.forEach(({ sendTo }, index) => {
    if (destinations.has(sendTo)) {
      context.addIssue({ code: 'custom', path: ['conversions', index, 'sendTo'], message: 'Mã chuyển đổi này đã có trong danh sách.' });
    }
    destinations.add(sendTo);
  });
});

export type WebsiteTrackingSettings = z.infer<typeof websiteTrackingSchema>;
