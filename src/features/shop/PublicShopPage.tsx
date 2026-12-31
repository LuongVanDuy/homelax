import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Box, Button, ButtonBase, Dialog, DialogContent, IconButton, Pagination, Paper, Stack, Typography } from '@mui/material';
import { ArrowRight, PackageOpen, X } from 'lucide-react';
import { SHOP_PUBLIC_NAME, type ShopProductCard, type ShopSettings } from '@tinyhouse/contracts';
import { PublicContainer, PublicSurface } from '../../components/public';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { PublicLink } from '../../app/router/PublicLink';
import { publicSite } from '../../components/public/publicSite';
import { usePublicShopCategories, usePublicShopProducts, usePublicShopSettings, useShopStorefront } from './shop.api';
import { designTokens } from '../../app/theme/tokens';
import { ShopHighlights, ShopProductCardView, ShopProductGallery, ShopProductGrid, ShopProductSummary, ShopZaloButton } from './components/ShopProductParts';
import { shopPaths } from './shopPresentation';

const CATEGORY_PARAM = 'danh-muc';
const PAGE_SIZE = 24;
const PRODUCTS_ID = 'shop-products';
const brand = designTokens.colors.brand;

/** Title block: photo background when the CMS sets one, brand gradient otherwise. */
function ShopHero({ title, settings }: { title: string; settings: ShopSettings | undefined }) {
  const image = settings?.heroImage;
  return <Box component="header" sx={{ position: 'relative', overflow: 'hidden', color: 'common.white',
    background: `linear-gradient(120deg, #7a1f0c 0%, ${brand[700]} 55%, ${brand[500]} 100%)` }}>
    {image && <Box component="img" src={image} alt="" aria-hidden="true" fetchPriority="high" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
    <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, background: image ? 'linear-gradient(90deg, rgba(40,8,4,.86) 0%, rgba(40,8,4,.6) 45%, rgba(40,8,4,.12) 100%)' : 'none' }} />
    <PublicContainer>
      <Box sx={{ position: 'relative', py: { xs: 6, md: 9 }, maxWidth: 640 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 800, letterSpacing: '.16em', textTransform: 'uppercase', color: brand[200] }}>Homelax</Typography>
        <Typography component="h1" sx={{ mt: 1, fontSize: { xs: 32, md: 48 }, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-.02em' }}>{title}</Typography>
        {settings?.pageIntro && <Typography sx={{ mt: 2, fontSize: { xs: 15, md: 17 }, lineHeight: 1.7, opacity: .92, whiteSpace: 'pre-line' }}>{settings.pageIntro}</Typography>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3.5 }}>
          <Button variant="contained" size="large" endIcon={<ArrowRight size={18} />} sx={{ minHeight: 52, px: 3, fontWeight: 800, borderRadius: 2.5 }}
            onClick={() => document.getElementById(PRODUCTS_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Xem sản phẩm</Button>
          <ShopZaloButton label="Tư vấn qua Zalo" hint="" sx={{ minHeight: 52, bgcolor: 'common.white', color: `${designTokens.colors.navy[900]} !important`, boxShadow: 'none', '&:hover': { bgcolor: 'grey.100' } }} />
        </Stack>
      </Box>
    </PublicContainer>
  </Box>;
}

function CategoryChips({ value, items, onChange }: { value: string; items: { id: string; name: string; slug: string }[]; onChange: (slug: string) => void }) {
  const chip = (slug: string, label: string) => {
    const active = slug === value;
    return <ButtonBase key={slug || 'all'} onClick={() => onChange(slug)} aria-pressed={active}
      sx={{ flexShrink: 0, minHeight: 44, px: 2.25, borderRadius: 999, fontSize: 14.5, fontWeight: 700, whiteSpace: 'nowrap', border: 1.5, transition: 'all .2s',
        borderColor: active ? 'primary.main' : 'divider', bgcolor: active ? 'primary.main' : 'background.paper', color: active ? 'common.white' : 'text.primary',
        '&:hover': { borderColor: 'primary.main', color: active ? 'common.white' : brand[700] } }}>{label}</ButtonBase>;
  };
  return <Box role="group" aria-label="Danh mục sản phẩm" sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: .5, mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
    {chip('', 'Tất cả')}
    {items.map(item => chip(item.slug, item.name))}
  </Box>;
}

function ZaloGroupBand({ settings }: { settings: ShopSettings | undefined }) {
  const href = settings?.zaloGroupUrl || publicSite.zaloUrl;
  const opensGroup = href !== publicSite.zaloUrl;
  return <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 4, p: { xs: 3, md: 5 }, color: 'common.white', background: `linear-gradient(120deg, ${designTokens.colors.navy[900]} 0%, #3b1d0e 100%)` }}>
    <Box aria-hidden="true" sx={{ position: 'absolute', right: -60, top: -60, width: 240, height: 240, borderRadius: '50%', bgcolor: brand[500], opacity: .18 }} />
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ position: 'relative', alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
      <Box sx={{ maxWidth: 620 }}>
        <Typography component="h2" sx={{ fontSize: { xs: 22, md: 28 }, fontWeight: 800, lineHeight: 1.25, textWrap: 'balance' }}>{'Cần hỗ trợ mua hàng và dịch\u00a0vụ tại Tiện\u00a0ích Homelax?'}</Typography>
        <Typography sx={{ mt: 1.25, opacity: .85, lineHeight: 1.7 }}>
          {opensGroup ? 'Tham gia nhóm Zalo để nhận ưu đãi và thông tin sản phẩm mới.' : 'Nhắn Zalo để được tư vấn và cập nhật ưu đãi.'}
        </Typography>
      </Box>
      <ShopZaloButton href={href} label={opensGroup ? 'Tham gia nhóm Zalo' : 'Nhắn Zalo với Homelax'} hint="" sx={{ flexShrink: 0, px: 3 }} />
    </Stack>
  </Box>;
}

function QuickView({ product, onClose }: { product: ShopProductCard | null; onClose: () => void }) {
  const settings = usePublicShopSettings();
  return <Dialog open={!!product} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="shop-quick-view-title"
    slotProps={{ paper: { sx: { borderRadius: 3, m: { xs: 1.5, sm: 4 }, width: { xs: 'calc(100% - 24px)', sm: undefined } } } }}>
    <IconButton aria-label="Đóng" onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8, zIndex: 1, width: 44, height: 44, bgcolor: 'background.paper' }}><X size={20} /></IconButton>
    {product && <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
      <Box id="shop-quick-view-title" sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, pt: { xs: 4, md: 0 } }}>
        <ShopProductGallery images={product.images} name={product.name} compact />
        <ShopProductSummary product={product} settings={settings.data} headingLevel="h2" />
      </Box>
    </DialogContent>}
  </Dialog>;
}

export function PublicShopPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get(CATEGORY_PARAM) || '';
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 100000 ? rawPage : 1;
  const settings = usePublicShopSettings();
  const categories = usePublicShopCategories();
  const storefront = useShopStorefront(!category);
  const products = usePublicShopProducts({ category, page, pageSize: PAGE_SIZE }, !!category);
  const [quickView, setQuickView] = useState<ShopProductCard | null>(null);
  const mode = settings.data?.displayMode || 'page';
  const title = settings.data?.pageTitle || SHOP_PUBLIC_NAME;
  const selected = categories.data?.find(item => item.slug === category);
  // A removed or renamed category (old link, bookmark): fall back to the whole shop instead of an empty page.
  const staleCategory = !!category && !!categories.data && !selected;
  useEffect(() => {
    if (!staleCategory) return;
    const next = new URLSearchParams(params); next.delete(CATEGORY_PARAM); next.delete('page');
    setParams(next, { replace: true });
  }, [staleCategory, params, setParams]);
  useEffect(() => { document.title = `${selected ? `${selected.name} - ` : ''}${title}${/homelax/i.test(title) ? '' : ' - Homelax'}`; }, [selected, title]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key === CATEGORY_PARAM) next.delete('page');
    setParams(next);
    window.scrollTo({ top: 0 });
  };
  const card = (product: ShopProductCard) => <ShopProductCardView key={product.id} product={product} mode={mode} onOpen={setQuickView} />;
  const empty = (text: string) => <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
    <PackageOpen size={36} aria-hidden="true" /><Typography component="h2" variant="h6" sx={{ mt: 2 }}>{text}</Typography>
    {category && <Button onClick={() => update(CATEGORY_PARAM, '')} sx={{ mt: 1 }}>Xem tất cả sản phẩm</Button>}
  </Paper>;

  const highlights = settings.data?.highlights || [];
  return <PublicSurface>
    <ShopHero title={title} settings={settings.data} />
    <PublicContainer><Stack spacing={{ xs: 4, md: 5 }} sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 6, md: 9 } }}>
    {highlights.length > 0 ? <Paper elevation={0} sx={{ position: 'relative', p: { xs: 2, md: 3 }, borderRadius: 4, border: 1, borderColor: 'divider', bgcolor: designTokens.colors.brand[50] }}>
      <ShopHighlights items={highlights} />
    </Paper> : null}
    <Box id={PRODUCTS_ID} sx={{ scrollMarginTop: 96 }}>
      {categories.isError ? <Alert severity="error" action={<Button onClick={() => void categories.refetch()}>Thử lại</Button>}>Không tải được danh mục.</Alert>
        : (categories.data?.length || 0) > 0 && <CategoryChips value={category} items={categories.data || []} onChange={slug => update(CATEGORY_PARAM, slug)} />}
      {category && <Typography component="h2" sx={{ mt: 3, fontSize: { xs: 24, md: 30 }, fontWeight: 800 }}>{selected?.name || 'Đang tải…'}
        {products.data && <Box component="span" sx={{ ml: 1.5, fontSize: 15, fontWeight: 600, color: 'text.secondary' }}>{products.data.pagination.total} sản phẩm</Box>}</Typography>}
    </Box>

    {!category ? (storefront.isPending ? <LoadingState /> : storefront.isError
      ? <Alert severity="error" action={<Button onClick={() => void storefront.refetch()}>Thử lại</Button>}>Không tải được sản phẩm. Vui lòng thử lại.</Alert>
      : !storefront.data.length ? empty(`${SHOP_PUBLIC_NAME} đang cập nhật sản phẩm`)
      : <Stack spacing={{ xs: 5, md: 7 }}>{storefront.data.map(section => <Box component="section" key={section.id} aria-labelledby={`shop-${section.id}`}>
          <Stack direction="row" sx={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: { xs: 2, md: 3 } }}>
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', color: 'primary.main' }}>{section.productCount} sản phẩm</Typography>
              <Typography id={`shop-${section.id}`} component="h2" sx={{ mt: .5, fontSize: { xs: 22, md: 30 }, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-.01em' }}>{section.name}</Typography>
            </Box>
            {section.productCount > section.products.length && <Button component={PublicLink} to={`${shopPaths.home}?${CATEGORY_PARAM}=${section.slug}`} endIcon={<ArrowRight size={17} />}
              onClick={(event: React.MouseEvent) => { if (!event.ctrlKey && !event.metaKey) { event.preventDefault(); update(CATEGORY_PARAM, section.slug); } }}>Xem tất cả</Button>}
          </Stack>
          <ShopProductGrid>{section.products.map(card)}</ShopProductGrid>
        </Box>)}</Stack>)
      : (products.isPending ? <LoadingState /> : products.isError
        ? <Alert severity="error" action={<Button onClick={() => void products.refetch()}>Thử lại</Button>}>Không tải được sản phẩm. Vui lòng thử lại.</Alert>
        : !products.data.items.length ? empty(selected ? 'Danh mục chưa có sản phẩm' : 'Danh mục không còn tồn tại')
        : <Stack spacing={4}>
            <ShopProductGrid>{products.data.items.map(card)}</ShopProductGrid>
            {products.data.pagination.totalPages > 1 && <Pagination count={products.data.pagination.totalPages} page={page} onChange={(_, value) => update('page', String(value))} color="primary" sx={{ alignSelf: 'center' }} />}
          </Stack>)}
    {(storefront.data?.length || products.data?.items.length) ? <ZaloGroupBand settings={settings.data} /> : null}
    <QuickView product={quickView} onClose={() => setQuickView(null)} />
  </Stack></PublicContainer></PublicSurface>;
}
