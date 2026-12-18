import { publicSite } from '../../components/public/publicSite';
import type { ShopProductCard, ShopSettings } from '@tinyhouse/contracts';

export const shopPaths = { home: '/gian-hang', product: (slug: string) => `/gian-hang/${encodeURIComponent(slug)}` };

export function formatVnd(value: number | null) {
  return value === null ? 'Liên hệ' : `${value.toLocaleString('vi-VN')}₫`;
}

/** Vietnamese name → URL slug, used to prefill the slug field in the CMS. */
export function shopSlugFromName(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 160);
}

export const stockLabel = (status: ShopProductCard['stockStatus']) => status === 'in_stock' ? 'Còn hàng' : 'Hết hàng';

/** Shop contact: the CMS number when set, otherwise the Homelax Zalo/hotline. */
export function shopContact(settings: Pick<ShopSettings, 'contactPhone'> | undefined) {
  const phone = settings?.contactPhone || publicSite.phone;
  return { phone, zaloUrl: `https://zalo.me/${phone}`, telUrl: `tel:${phone}`, isDefault: phone === publicSite.phone };
}

export const promoLines = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

/** Whole-percent discount from the crossed-out price; null when there is no real discount to show. */
export function discountPercent(product: Pick<ShopProductCard, 'priceVnd' | 'compareAtPriceVnd'>) {
  const { priceVnd: price, compareAtPriceVnd: compare } = product;
  if (price === null || compare === null || compare <= price) return null;
  const percent = Math.round((1 - price / compare) * 100);
  return percent > 0 ? percent : null;
}
