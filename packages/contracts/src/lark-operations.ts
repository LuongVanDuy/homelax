import { z } from 'zod';
import { listQueryBaseSchema, pagedResponseSchema } from './list.js';

export const ROOM_QUOTE_GROUPS = {
  sale_outsource: { label: 'Sale outsource', rates: [{ months: 12, percent: 45 }, { months: 6, percent: 40 }] },
  internal_affiliate: { label: 'Nhân sự nội bộ', rates: [{ months: 12, percent: 32.5 }, { months: 6, percent: null }] },
  independent_affiliate: { label: 'CTV độc lập', rates: [{ months: 12, percent: 29.4 }, { months: 6, percent: null }] },
  resident_affiliate: { label: 'Cư dân', rates: [{ months: 12, percent: 29.4 }, { months: 6, percent: null }] },
} as const;

export const affiliateRateSchema = z.number().min(0).max(100).multipleOf(0.0001);
export const affiliateSixMonthRatesSchema = z.strictObject({
  internal_affiliate: affiliateRateSchema.nullable(),
  independent_affiliate: affiliateRateSchema.nullable(),
  resident_affiliate: affiliateRateSchema.nullable(),
});
export type AffiliateSixMonthRates = z.infer<typeof affiliateSixMonthRatesSchema>;
export const EMPTY_AFFILIATE_SIX_MONTH_RATES: AffiliateSixMonthRates = {
  internal_affiliate: null, independent_affiliate: null, resident_affiliate: null,
};
export const AFFILIATE_SIX_MONTH_SETTING = 'affiliate_six_month_rates';

export function parseAffiliateSixMonthRates(value?: string | null): AffiliateSixMonthRates {
  if (!value) return EMPTY_AFFILIATE_SIX_MONTH_RATES;
  try {
    return affiliateSixMonthRatesSchema.parse(JSON.parse(value));
  } catch {
    return EMPTY_AFFILIATE_SIX_MONTH_RATES;
  }
}

export function affiliateRentRate(code: string, months: number, sixMonth: AffiliateSixMonthRates = EMPTY_AFFILIATE_SIX_MONTH_RATES) {
  const group = ROOM_QUOTE_GROUPS[code as keyof typeof ROOM_QUOTE_GROUPS];
  const rate = group?.rates?.find(value => value.months === months);
  if (!rate) return null;
  return rate.percent ?? sixMonth[code as keyof AffiliateSixMonthRates] ?? null;
}

export function commissionFromReceivedRent(rentVnd: number, rate: number) {
  return Math.round(rentVnd * Math.round(rate * 10_000) / 1_000_000);
}

export const roomFeesSchema = z.object({
  electricRateVnd: z.number().int().min(0).max(1_000_000_000).nullable(),
  waterRateVnd: z.number().int().min(0).max(1_000_000_000).nullable(),
  serviceFeeVnd: z.number().int().min(0).max(1_000_000_000).nullable(),
}).strict();

export const affiliateRoomRatesSchema = z.array(z.object({
  group: z.string(), months: z.number(), percent: z.number().nullable(), amountVnd: z.number().nullable(),
}));

export const roomQuotePageSchema = pagedResponseSchema(z.object({
  id: z.string(), buildingCode: z.string(), roomCode: z.string(),
  fees: roomFeesSchema.nullable(),
  quotes: affiliateRoomRatesSchema,
}));

export const roomTypeQuotesQuerySchema = z.object({
  roomTypeIds: z.string().max(5000).transform(value => [...new Set(value.split(',').map(id => id.trim()))])
    .pipe(z.array(z.string().min(1).max(200)).min(1).max(24)),
});
export const roomTypeQuotesSchema = z.array(z.object({ id: z.string(), priceVnd: z.number(), quotes: affiliateRoomRatesSchema }));
export type AffiliateRoomTypeQuote = z.infer<typeof roomTypeQuotesSchema>[number];

export const b2cTeamQuerySchema = listQueryBaseSchema;
export const b2cTeamPageSchema = pagedResponseSchema(z.object({
  id: z.string(), name: z.string(), role: z.string(), roleCode: z.string(), status: z.string(),
  managerId: z.string().nullable(),
}));
export const b2cManagersSchema = z.array(z.object({ id: z.string(), name: z.string(), collaboratorCount: z.number().int().nonnegative() }));
export const b2cTeamWriteSchema = z.strictObject({
  managerId: z.string().trim().min(1).nullable().optional(),
  status: z.enum(['Hoạt động', 'Đã khóa']).optional(),
}).refine(value => value.status !== undefined || value.managerId !== undefined, 'Chọn thao tác cần cập nhật.');

export const homeBannerSchema = z.object({ image: z.string().regex(/^\/uploads\/[\w./%-]+$/).refine(path => !path.includes('..') && !path.toLowerCase().includes('%2e')).nullable() }).strict();
