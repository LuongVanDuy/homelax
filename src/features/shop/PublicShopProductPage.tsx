import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { Alert, Box, Breadcrumbs, Button, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SHOP_PUBLIC_NAME } from '@tinyhouse/contracts';
import { PublicContainer, PublicSurface } from '../../components/public';
import { PublicShareButton } from '../../components/public/PublicShareButton';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { PublicLink } from '../../app/router/PublicLink';
import { roomDescriptionDisplayHtml } from '../rooms/roomDescription';
import { usePublicShopProduct, usePublicShopProducts, usePublicShopSettings } from './shop.api';
import { designTokens } from '../../app/theme/tokens';
import { ShopProductCardView, ShopProductGallery, ShopProductGrid, ShopProductSummary, ShopZaloButton, shopPriceColor } from './components/ShopProductParts';
import { formatVnd, shopPaths } from './shopPresentation';

const richTextSx = {
  fontSize: 16, lineHeight: 1.85, overflowWrap: 'anywhere', color: 'text.secondary',
  '& h2': { fontSize: { xs: 20, md: 23 }, fontWeight: 800, color: 'text.primary', mt: 3.5, mb: 1.25, '&:first-of-type': { mt: 0 } },
  '& li': { mb: .5 }, '& li::marker': { color: 'primary.main' }, '& h3': { fontSize: 20, fontWeight: 700, color: 'text.primary', mt: 2.5 },
  '& p': { mb: 2 }, '& ul,& ol': { pl: 3, mb: 2 }, '& ul': { listStyleType: 'disc' }, '& ol': { listStyleType: 'decimal' },
  '& a': { color: 'primary.main', textDecoration: 'underline' }, '& img': { maxWidth: '100%', height: 'auto', borderRadius: 2 },
  '& table': { display: 'block', overflowX: 'auto', maxWidth: '100%' }, '& td,& th': { border: 1, borderColor: 'divider', p: 1 },
} as const;

export function PublicShopProductPage() {
  const { productSlug = '' } = useParams();
  const query = usePublicShopProduct(productSlug), product = query.data;
  const settings = usePublicShopSettings();
  const related = usePublicShopProducts({ category: product?.category.slug || '', page: 1, pageSize: 5 }, !!product);
  const [tab, setTab] = useState('description');
  useEffect(() => { if (product) document.title = `${product.name} - Homelax`; }, [product]);

  const tabs = [
    { id: 'description', label: 'Mô tả sản phẩm', html: product?.description || '' },
    { id: 'shipping', label: 'Chính sách giao hàng', html: settings.data?.shippingPolicy || '' },
    { id: 'business', label: 'Hỗ trợ doanh nghiệp', html: settings.data?.businessSupport || '' },
  ].filter(item => item.html.trim());
  const activeTab = tabs.find(item => item.id === tab) || tabs[0];
  const banner = settings.data?.bannerImage;
  const bannerImage = banner && <Box component="img" src={banner} alt="Ưu đãi Tiện ích Homelax" sx={{ display: 'block', width: '100%', borderRadius: 2 }} />;
  const otherProducts = (related.data?.items || []).filter(item => item.id !== product?.id).slice(0, 4);

  return <PublicSurface><PublicContainer><Box sx={{ py: { xs: 3, md: 5 }, pb: { xs: 14, lg: 8 } }}>
    {query.isPending ? <LoadingState /> : query.isError ? <Stack spacing={2}>
      <Button component={PublicLink} to={shopPaths.home} startIcon={<ArrowLeft size={18} />} color="secondary" sx={{ alignSelf: 'flex-start' }}>Về Tiện ích Homelax</Button>
      <Alert severity="warning" action={<Button onClick={() => void query.refetch()}>Tải lại</Button>}>{(query.error as { status?: number }).status === 404 ? 'Sản phẩm không tồn tại hoặc đã ngừng hiển thị.' : 'Không thể tải sản phẩm. Vui lòng thử lại.'}</Alert>
    </Stack> : product && <>
      <Breadcrumbs sx={{ mb: 3, fontSize: 14, '& a': { textDecoration: 'none', '&:hover': { color: 'primary.main' } } }}>
        <Box component={PublicLink} to={shopPaths.home} sx={{ color: 'text.secondary' }}>{settings.data?.pageTitle || SHOP_PUBLIC_NAME}</Box>
        <Box component={PublicLink} to={`${shopPaths.home}?danh-muc=${product.category.slug}`} sx={{ color: 'text.secondary' }}>{product.category.name}</Box>
        <Typography sx={{ fontSize: 'inherit', color: 'text.primary', maxWidth: { xs: 180, sm: 'none' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</Typography>
      </Breadcrumbs>
      <Box sx={{ display: 'grid', gap: { xs: 3, md: 5 }, alignItems: 'start',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)', xl: banner ? '220px minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)' } }}>
        {banner && <Box sx={{ display: { xs: 'none', xl: 'block' }, position: 'sticky', top: 96, borderRadius: 3, overflow: 'hidden', boxShadow: designTokens.shadows.md }}>
          {settings.data?.bannerLink ? <Box component={PublicLink} to={settings.data.bannerLink} sx={{ display: 'block' }}>{bannerImage}</Box> : bannerImage}
        </Box>}
        <Stack spacing={2}>
          <ShopProductGallery images={product.images} name={product.name} />
          <Box><PublicShareButton href={shopPaths.product(product.slug)} title={product.name} /></Box>
        </Stack>
        <ShopProductSummary product={product} settings={settings.data} />
      </Box>

      {activeTab && <Paper variant="outlined" sx={{ mt: { xs: 5, md: 7 }, borderRadius: 4, overflow: 'hidden' }}>
        <Tabs value={activeTab.id} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto" aria-label="Thông tin sản phẩm"
          sx={{ px: { xs: 1, md: 2 }, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider', '& .MuiTab-root': { minHeight: 56, fontWeight: 700, textTransform: 'none', fontSize: 15 },
            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' } }}>
          {tabs.map(item => <Tab key={item.id} value={item.id} label={item.label} />)}
        </Tabs>
        <Box component="article" sx={{ ...richTextSx, p: { xs: 2.5, md: 4 }, maxWidth: 1000 }} dangerouslySetInnerHTML={{ __html: roomDescriptionDisplayHtml(activeTab.html) }} />
      </Paper>}

      {otherProducts.length > 0 && <Box component="section" sx={{ mt: { xs: 5, md: 7 } }} aria-labelledby="shop-related">
        <Stack direction="row" sx={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: { xs: 2, md: 3 } }}>
          <Typography id="shop-related" component="h2" sx={{ fontSize: { xs: 22, md: 28 }, fontWeight: 800, letterSpacing: '-.01em' }}>Có thể bạn cũng thích</Typography>
          <Button component={PublicLink} to={`${shopPaths.home}?danh-muc=${product.category.slug}`} endIcon={<ArrowRight size={17} />}>Xem thêm</Button>
        </Stack>
        <ShopProductGrid>{otherProducts.map(item => <ShopProductCardView key={item.id} product={item} mode="page" onOpen={() => undefined} />)}</ShopProductGrid>
      </Box>}

      {/* Mobile/tablet: keep price and the order button in reach while reading. */}
      <Box sx={{ display: { xs: 'flex', lg: 'none' }, position: 'fixed', insetInline: 0, bottom: 0, zIndex: 1100, gap: 1.5, alignItems: 'center',
        px: 2, pt: 1.25, pb: 'calc(10px + env(safe-area-inset-bottom, 0px))', bgcolor: 'rgba(255,255,255,.96)', backdropFilter: 'blur(12px)', borderTop: 1, borderColor: 'divider', boxShadow: '0 -8px 24px -12px rgba(15,23,42,.25)' }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography noWrap sx={{ fontSize: 13, color: 'text.secondary' }}>{product.name}</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: shopPriceColor, lineHeight: 1.3 }}>{formatVnd(product.priceVnd)}</Typography>
        </Box>
        <ShopZaloButton settings={settings.data} label="Đặt qua Zalo" hint="" sx={{ minHeight: 48, flexShrink: 0, px: 2.5 }} />
      </Box>
    </>}
  </Box></PublicContainer></PublicSurface>;
}
