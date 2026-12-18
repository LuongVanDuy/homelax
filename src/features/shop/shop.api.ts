import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  SHOP_DEFAULT_SETTINGS, shopAdminPageSchema, shopAdminProductSchema, shopCategoriesSchema, shopPublicPageSchema,
  shopPublicProductSchema, shopSettingsSchema, shopStorefrontSchema, type ShopListQuery,
} from '@tinyhouse/contracts';
import { ApiClient } from '../../services/apiClient';
import { listQueryString } from '../../lib/api/listQuery';
import { accountSessionGuard } from '../account/api/account.api';
import { IdentityStore, getIdentityScope } from '../auth/identityStore';

const publicSessionRetry = (attempt: number, error: unknown) => attempt < 1 && (error as { code?: string })?.code === 'SESSION_CHANGED';
const adminScope = () => getIdentityScope(IdentityStore.get());

/* ---------- Public ---------- */
export function usePublicShopSettings() {
  return useQuery({ queryKey: ['shop', 'public', 'settings'], retry: publicSessionRetry, staleTime: 60_000,
    queryFn: async () => shopSettingsSchema.parse(await ApiClient.get('/v2/public/shop/settings', { bypassCache: true })),
    placeholderData: SHOP_DEFAULT_SETTINGS });
}
export function useShopStorefront(enabled = true) {
  return useQuery({ queryKey: ['shop', 'public', 'storefront'], enabled, retry: publicSessionRetry, staleTime: 0,
    queryFn: async () => shopStorefrontSchema.parse(await ApiClient.get('/v2/public/shop/storefront', { bypassCache: true })) });
}
export function usePublicShopCategories() {
  return useQuery({ queryKey: ['shop', 'public', 'categories'], retry: publicSessionRetry,
    queryFn: async () => shopCategoriesSchema.parse(await ApiClient.get('/v2/public/shop/categories', { bypassCache: true })) });
}
export function usePublicShopProducts(params: Partial<ShopListQuery>, enabled = true) {
  return useQuery({ queryKey: ['shop', 'public', 'products', params], enabled, retry: publicSessionRetry, staleTime: 0,
    queryFn: async () => shopPublicPageSchema.parse(await ApiClient.get(`/v2/public/shop/products${listQueryString(params)}`, { bypassCache: true })) });
}
export function usePublicShopProduct(slug: string) {
  return useQuery({ queryKey: ['shop', 'public', 'product', slug], enabled: !!slug, retry: publicSessionRetry, staleTime: 0,
    queryFn: async () => shopPublicProductSchema.parse(await ApiClient.get(`/v2/public/shop/products/${encodeURIComponent(slug)}`, { bypassCache: true })) });
}

/* ---------- CMS ---------- */
export function useShopCategories() {
  const guard = accountSessionGuard();
  return useQuery({ queryKey: ['shop', adminScope(), 'categories'], retry: false,
    queryFn: async () => { guard(); const result = await ApiClient.get('/v2/shop/categories', { bypassCache: true }); guard(); return shopCategoriesSchema.parse(result); } });
}
export function useShopProducts(params: Partial<ShopListQuery>) {
  const guard = accountSessionGuard();
  return useQuery({ queryKey: ['shop', adminScope(), 'products', params], retry: false, staleTime: 0,
    queryFn: async () => { guard(); const result = await ApiClient.get(`/v2/shop/products${listQueryString(params)}`, { bypassCache: true }); guard(); return shopAdminPageSchema.parse(result); } });
}
export function useAdminShopProduct(id?: string) {
  const guard = accountSessionGuard();
  return useQuery({ queryKey: ['shop', adminScope(), 'product', id], enabled: !!id, retry: false, refetchOnWindowFocus: false,
    queryFn: async () => { guard(); const result = await ApiClient.get(`/v2/shop/products/${encodeURIComponent(id!)}`, { bypassCache: true }); guard(); return shopAdminProductSchema.parse(result); } });
}
export function useAdminShopSettings() {
  const guard = accountSessionGuard();
  return useQuery({ queryKey: ['shop', adminScope(), 'settings'], retry: false, refetchOnWindowFocus: false,
    queryFn: async () => { guard(); const result = await ApiClient.get('/v2/shop/settings', { bypassCache: true }); guard(); return shopSettingsSchema.parse(result); } });
}
export function useShopWrite() {
  const client = useQueryClient(); const guard = accountSessionGuard();
  return useMutation({ retry: false,
    mutationFn: async ({ path, method, body }: { path: string; method: 'post' | 'patch' | 'put' | 'delete'; body?: unknown }) => {
      guard(); const result = await ApiClient[method](`/v2/shop/${path}`, body); guard(); return result;
    },
    onSuccess: () => { guard(); void client.invalidateQueries({ queryKey: ['shop'] }); void client.invalidateQueries({ queryKey: ['audit-logs'] }); } });
}
export const shopError = (error: unknown) => error instanceof Error ? error.message : 'Không thể lưu thay đổi. Vui lòng thử lại.';
