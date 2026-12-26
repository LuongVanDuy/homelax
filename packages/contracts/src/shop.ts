import { z } from 'zod';
import { listQueryBaseSchema, pagedResponseSchema } from './list.js';

/** Name of the public shop page (client, 2026-12-26). The CMS keeps calling its own screen "Gian hàng". */
export const SHOP_PUBLIC_NAME = 'Tiện ích Homelax';

/** Gian hàng (2026-12-18): product showcase only. Orders go to Zalo; the website has no cart or checkout. */
export const SHOP_STOREFRONT_ITEMS_PER_CATEGORY = 8;
export const SHOP_MAX_PRODUCT_IMAGES = 10;
export const SHOP_MAX_HIGHLIGHTS = 4;

export const shopSlugSchema = z.string().trim().min(1).max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug chỉ gồm chữ thường, số và dấu gạch nối.');
const shopImageSchema = z.string().trim().min(1).max(2000)
  .refine(value => /^\/(?!\/)[^\s]*$/.test(value) || /^https?:\/\/[^\s]+$/i.test(value), 'Ảnh phải là đường dẫn nội bộ hoặc URL HTTP(S).');
const optionalImageSchema = z.string().trim().max(2000)
  .refine(value => !value || /^\/(?!\/)[^\s]*$/.test(value) || /^https?:\/\/[^\s]+$/i.test(value), 'Ảnh phải là đường dẫn nội bộ hoặc URL HTTP(S).');
const optionalLinkSchema = z.string().trim().max(2000)
  .refine(value => !value || /^\/(?!\/)[^\s]*$/.test(value) || /^https?:\/\/[^\s]+$/i.test(value), 'Liên kết phải là đường dẫn nội bộ hoặc URL HTTP(S).');
const moneySchema = z.number().int().min(0).max(2_000_000_000).nullable();

export const shopStockStatusSchema = z.enum(['in_stock', 'out_of_stock']);
export const shopProductStatusSchema = z.enum(['draft', 'published']);
export const shopDisplayModeSchema = z.enum(['popup', 'page']);

export const shopCategoryWriteSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: shopSlugSchema,
  sortOrder: z.number().int().min(0).max(9999),
}).strict();
export const shopCategorySchema = shopCategoryWriteSchema.extend({ id: z.string(), productCount: z.number().int().nonnegative() });
export const shopCategoriesSchema = z.array(shopCategorySchema);

const shopProductBaseSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: shopSlugSchema,
  categoryId: z.string().min(1),
  brand: z.string().trim().max(120),
  priceVnd: moneySchema,
  compareAtPriceVnd: moneySchema,
  stockStatus: shopStockStatusSchema,
  images: z.array(shopImageSchema).min(1, 'Thêm ít nhất một ảnh sản phẩm.').max(SHOP_MAX_PRODUCT_IMAGES),
  shortDescription: z.string().trim().max(1000),
  promoText: z.string().trim().max(1000),
  description: z.string().trim().max(100000),
  sortOrder: z.number().int().min(0).max(9999),
  status: shopProductStatusSchema,
}).strict();
function checkComparePrice(value: { priceVnd: number | null; compareAtPriceVnd: number | null }, ctx: z.RefinementCtx) {
  if (value.compareAtPriceVnd !== null && (value.priceVnd === null || value.compareAtPriceVnd <= value.priceVnd)) {
    ctx.addIssue({ code: 'custom', path: ['compareAtPriceVnd'], message: 'Giá gốc phải lớn hơn giá bán.' });
  }
}
export const shopProductWriteSchema = shopProductBaseSchema.superRefine(checkComparePrice);
export const shopProductUpdateSchema = shopProductBaseSchema.extend({ expectedRevision: z.number().int().nonnegative() }).superRefine(checkComparePrice);
export const shopDeleteSchema = z.object({ expectedRevision: z.number().int().nonnegative() }).strict();

const shopCategoryRefSchema = z.object({ id: z.string(), name: z.string(), slug: z.string() });
export const shopProductCardSchema = z.object({
  id: z.string(), name: z.string(), slug: z.string(), brand: z.string(),
  priceVnd: moneySchema, compareAtPriceVnd: moneySchema, stockStatus: shopStockStatusSchema,
  images: z.array(z.string()), shortDescription: z.string(), promoText: z.string(),
  category: shopCategoryRefSchema,
}).strip();
export const shopPublicProductSchema = shopProductCardSchema.extend({ description: z.string(), updatedAt: z.string() });
export const shopAdminProductSchema = shopPublicProductSchema.extend({
  categoryId: z.string(), sortOrder: z.number().int(), status: shopProductStatusSchema,
  revision: z.number().int(), publishedAt: z.string().nullable(),
});
export const shopPublicPageSchema = pagedResponseSchema(shopProductCardSchema);
export const shopAdminPageSchema = pagedResponseSchema(shopAdminProductSchema);
export const shopListQuerySchema = listQueryBaseSchema.pick({ page: true, pageSize: true, search: true }).extend({
  category: z.string().max(160).default(''),
  status: z.enum(['', 'draft', 'published']).default(''),
});

export const shopStorefrontSchema = z.array(shopCategoryRefSchema.extend({
  productCount: z.number().int().nonnegative(),
  products: z.array(shopProductCardSchema),
}));

/** Invite link of the shop's Zalo group; empty sends customers to the Zalo chat instead. */
const zaloGroupUrlSchema = z.string().trim().max(500)
  .refine(value => !value || /^https:\/\/(?:[a-z0-9-]+\.)?zalo\.me\/\S+$/i.test(value), 'Dán link nhóm Zalo, ví dụ https://zalo.me/g/abc123.');

/** Shop-wide copy and contact, kept in website_settings so backups carry it. */
export const shopSettingsSchema = z.object({
  displayMode: shopDisplayModeSchema,
  pageTitle: z.string().trim().min(1).max(120),
  pageIntro: z.string().trim().max(600),
  contactPhone: z.string().trim().max(15).refine(value => !value || /^0\d{9,10}$/.test(value), 'Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0.'),
  zaloGroupUrl: zaloGroupUrlSchema,
  bannerImage: optionalImageSchema,
  bannerLink: optionalLinkSchema,
  shippingPolicy: z.string().trim().max(50000),
  businessSupport: z.string().trim().max(50000),
  /** Wide photo behind the page title; empty keeps a plain brand-colour header. */
  heroImage: optionalImageSchema,
  /** Up to 4 selling points shown on the shop and product pages; the shop owner writes them, empty hides the strip. */
  highlights: z.array(z.object({
    title: z.string().trim().min(1, 'Nhập tiêu đề.').max(60),
    text: z.string().trim().max(120),
  }).strict()).max(SHOP_MAX_HIGHLIGHTS),
}).strict();
export const SHOP_DEFAULT_SETTINGS: ShopSettings = {
  displayMode: 'page', pageTitle: SHOP_PUBLIC_NAME, pageIntro: '', contactPhone: '', zaloGroupUrl: '',
  bannerImage: '', bannerLink: '', shippingPolicy: '', businessSupport: '',
  heroImage: '', highlights: [],
};

export type ShopCategory = z.infer<typeof shopCategorySchema>;
export type ShopCategoryWrite = z.infer<typeof shopCategoryWriteSchema>;
export type ShopProductWrite = z.infer<typeof shopProductWriteSchema>;
export type ShopProductUpdate = z.infer<typeof shopProductUpdateSchema>;
export type ShopProductCard = z.infer<typeof shopProductCardSchema>;
export type ShopPublicProduct = z.infer<typeof shopPublicProductSchema>;
export type ShopAdminProduct = z.infer<typeof shopAdminProductSchema>;
export type ShopListQuery = z.infer<typeof shopListQuerySchema>;
export type ShopStorefront = z.infer<typeof shopStorefrontSchema>;
export type ShopSettings = z.infer<typeof shopSettingsSchema>;
export type ShopDisplayMode = z.infer<typeof shopDisplayModeSchema>;
