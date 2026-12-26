import { useState } from 'react';
import { Box, Button, ButtonBase, Chip, Stack, Typography } from '@mui/material';
import { BadgeCheck, Gift, Phone } from 'lucide-react';
import type { ShopProductCard, ShopSettings } from '@tinyhouse/contracts';
import { PublicImage } from '../../../components/public/PublicImage';
import { handleZaloClick } from '../../../components/public/ZaloChooser';
import ImageLightboxModal from '../../../components/ui/media/ImageLightboxModal';
import { PublicLink } from '../../../app/router/PublicLink';
import { designTokens } from '../../../app/theme/tokens';
import { discountPercent, formatVnd, promoLines, shopContact, shopPaths, stockLabel } from '../shopPresentation';

export const shopPriceColor = '#c62828';
const brand = designTokens.colors.brand;

const badgeSx = { position: 'absolute', px: 1, py: .25, borderRadius: 1, fontSize: 12, fontWeight: 800, lineHeight: 1.6, color: 'common.white' } as const;

/** Product card: photo with discount badge, name, short line and price. */
export function ShopProductCardView({ product, mode, onOpen }: { product: ShopProductCard; mode: ShopSettings['displayMode']; onOpen: (product: ShopProductCard) => void }) {
  const discount = discountPercent(product);
  const soldOut = product.stockStatus === 'out_of_stock';
  const body = <>
    <Box className="shop-card-media" sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'grey.100' }}>
      <Box className="shop-card-zoom" sx={{ transition: 'transform .5s cubic-bezier(.2,.7,.2,1)', opacity: soldOut ? .72 : 1 }}>
        <PublicImage src={product.images[0]} alt={product.name} aspectRatio="1 / 1" />
      </Box>
      {discount !== null && <Box sx={{ ...badgeSx, top: 10, left: 10, bgcolor: shopPriceColor }}>-{discount}%</Box>}
      {soldOut && <Box sx={{ ...badgeSx, top: 10, right: 10, bgcolor: 'rgba(15,23,42,.82)' }}>Hết hàng</Box>}
      <Box className="shop-card-cta" aria-hidden="true" sx={{ position: 'absolute', insetInline: 10, bottom: 10, py: 1, borderRadius: 999, textAlign: 'center', fontSize: 13, fontWeight: 700,
        bgcolor: 'rgba(255,255,255,.94)', color: 'text.primary', boxShadow: designTokens.shadows.md, opacity: 0, transform: 'translateY(8px)', transition: 'opacity .25s, transform .25s',
        display: { xs: 'none', md: 'block' } }}>{mode === 'popup' ? 'Xem nhanh' : 'Xem chi tiết'}</Box>
    </Box>
    <Stack spacing={.75} sx={{ p: { xs: 1.25, md: 1.75 }, flex: 1 }}>
      <Typography component="h3" sx={{ fontSize: { xs: 14, md: 15 }, fontWeight: 700, lineHeight: 1.4, color: 'text.primary', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere', minHeight: { md: '2.8em' } }}>{product.name}</Typography>
      {product.shortDescription && <Typography sx={{ display: { xs: 'none', sm: '-webkit-box' }, fontSize: 13, lineHeight: 1.5, color: 'text.secondary', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.shortDescription}</Typography>}
      <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1, flexWrap: 'wrap', mt: 'auto !important', pt: .5 }}>
        <Typography sx={{ color: shopPriceColor, fontWeight: 800, fontSize: { xs: 15, md: 17 } }}>{formatVnd(product.priceVnd)}</Typography>
        {product.compareAtPriceVnd !== null && <Typography sx={{ color: 'text.disabled', fontSize: 13, textDecoration: 'line-through' }}>{formatVnd(product.compareAtPriceVnd)}</Typography>}
      </Stack>
    </Stack>
  </>;
  const sx = { display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%', height: '100%', textAlign: 'left', borderRadius: 3, overflow: 'hidden',
    bgcolor: 'background.paper', border: 1, borderColor: 'divider', color: 'inherit', textDecoration: 'none', transition: 'box-shadow .25s, transform .25s, border-color .25s',
    '&:hover': { boxShadow: designTokens.shadows.lg, transform: 'translateY(-3px)', borderColor: 'transparent' },
    '&:hover .shop-card-zoom': { transform: 'scale(1.06)' }, '&:hover .shop-card-cta, &:focus-visible .shop-card-cta': { opacity: 1, transform: 'none' },
    '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 } } as const;
  return mode === 'popup'
    ? <ButtonBase component="article" onClick={() => onOpen(product)} aria-label={`Xem nhanh ${product.name}`} sx={sx}>{body}</ButtonBase>
    : <Box component={PublicLink} to={shopPaths.product(product.slug)} sx={sx}>{body}</Box>;
}

export function ShopProductGrid({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gap: { xs: 1.5, md: 2.5 }, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' } }}>{children}</Box>;
}

/** Shop owner's selling points from the CMS; renders nothing when the list is empty. */
export function ShopHighlights({ items, compact = false }: { items: ShopSettings['highlights'] | undefined; compact?: boolean }) {
  if (!items?.length) return null;
  return <Box component="ul" aria-label="Cam kết của Homelax" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: compact ? 1.25 : { xs: 1.5, md: 2 },
    gridTemplateColumns: compact ? 'repeat(auto-fit, minmax(190px, 1fr))' : { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${Math.min(items.length, 4)}, minmax(0, 1fr))` } }}>
    {items.map(item => <Box component="li" key={item.title} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', minWidth: 0 }}>
      <Box sx={{ flexShrink: 0, width: compact ? 32 : 40, height: compact ? 32 : 40, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: brand[50], color: brand[700] }}>
        <BadgeCheck size={compact ? 17 : 20} aria-hidden="true" />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800, fontSize: compact ? 13.5 : { xs: 14, md: 15 }, lineHeight: 1.35 }}>{item.title}</Typography>
        {item.text && <Typography sx={{ display: compact ? 'block' : { xs: 'none', sm: 'block' }, color: 'text.secondary', fontSize: compact ? 12.5 : 13, lineHeight: 1.45, mt: .25 }}>{item.text}</Typography>}
      </Box>
    </Box>)}
  </Box>;
}

/** Main photo with thumbnails; click opens the shared lightbox. */
export function ShopProductGallery({ images, name, compact = false }: { images: string[]; name: string; compact?: boolean }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const current = Math.min(active, images.length - 1);
  return <Stack direction={{ xs: 'column-reverse', sm: compact ? 'column-reverse' : 'row' }} spacing={1.25} sx={{ minWidth: 0 }}>
    {images.length > 1 && <Stack direction={{ xs: 'row', sm: compact ? 'row' : 'column' }} spacing={1} sx={{ overflowX: 'auto', flexShrink: 0, width: { sm: compact ? 'auto' : 84 } }}>
      {images.map((image, index) => <ButtonBase key={image + index} onClick={() => setActive(index)} aria-label={`Ảnh ${index + 1}`} aria-pressed={index === current}
        sx={{ width: compact ? 64 : 76, flexShrink: 0, borderRadius: 2, overflow: 'hidden', border: 2, borderColor: index === current ? 'primary.main' : 'transparent', opacity: index === current ? 1 : .7, transition: 'opacity .2s', '&:hover': { opacity: 1 } }}>
        <PublicImage src={image} alt="" aspectRatio="1 / 1" />
      </ButtonBase>)}
    </Stack>}
    <ButtonBase onClick={() => setLightbox(true)} aria-label={`Phóng to ảnh ${name}`} sx={{ flex: 1, minWidth: 0, borderRadius: 3, overflow: 'hidden', display: 'block', bgcolor: 'grey.100' }}>
      <PublicImage src={images[current]} alt={name} aspectRatio="1 / 1" priority />
    </ButtonBase>
    <ImageLightboxModal isOpen={lightbox} onClose={() => setLightbox(false)} images={images} currentIndex={current} onIndexChange={setActive} title={name} />
  </Stack>;
}

export function ShopZaloButton({ settings, href, label = 'Đặt hàng qua Zalo', hint = 'Nhân viên tư vấn và chốt đơn', sx }: { settings: ShopSettings | undefined; /** Replaces the chat link, e.g. a group invite. */ href?: string; label?: string; hint?: string; sx?: object }) {
  const contact = shopContact(settings);
  return <Button component="a" href={href || contact.zaloUrl} target="_blank" rel="noopener noreferrer" variant="contained" size="large"
    onClick={!href && contact.isDefault ? handleZaloClick : undefined}
    startIcon={<Box component="img" src="/brands/zalo-app.svg" alt="" aria-hidden="true" sx={{ width: 24, height: 24, borderRadius: '6px', bgcolor: 'common.white' }} />}
    sx={{ minHeight: 56, fontWeight: 800, borderRadius: 2.5, boxShadow: `0 10px 24px -10px ${brand[500]}`, ...sx }}>
    <Stack sx={{ alignItems: 'flex-start', lineHeight: 1.2 }}><span>{label}</span>{hint && <Box component="span" sx={{ fontSize: 12, fontWeight: 500, opacity: .9 }}>{hint}</Box>}</Stack>
  </Button>;
}

/** Price box, promo, the Zalo / hotline actions and highlights. Shared by the popup and the detail page. */
export function ShopProductSummary({ product, settings, headingLevel = 'h1' }: { product: ShopProductCard; settings: ShopSettings | undefined; headingLevel?: 'h1' | 'h2' }) {
  const contact = shopContact(settings);
  const lines = promoLines(product.promoText);
  const discount = discountPercent(product);
  const soldOut = product.stockStatus === 'out_of_stock';
  return <Stack spacing={2.25} sx={{ minWidth: 0 }}>
    <Stack spacing={1}>
      <Chip component={PublicLink} to={`${shopPaths.home}?danh-muc=${product.category.slug}`} clickable label={product.category.name} size="small"
        sx={{ alignSelf: 'flex-start', bgcolor: brand[50], color: brand[700], fontWeight: 700 }} />
      <Typography component={headingLevel} sx={{ fontSize: { xs: 24, md: headingLevel === 'h1' ? 32 : 26 }, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-.01em', overflowWrap: 'anywhere' }}>{product.name}</Typography>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary', fontSize: 14 }}>
        {product.brand && <Typography sx={{ fontSize: 'inherit' }}>Thương hiệu: <Box component="strong" sx={{ color: 'text.primary' }}>{product.brand}</Box></Typography>}
        <Chip size="small" label={stockLabel(product.stockStatus)} sx={{ fontWeight: 700, bgcolor: soldOut ? 'grey.200' : designTokens.colors.status.successSoft, color: soldOut ? 'text.secondary' : '#047857' }} />
      </Stack>
    </Stack>

    <Box sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 3, background: `linear-gradient(135deg, ${brand[50]} 0%, #fff5f2 100%)`, border: 1, borderColor: brand[100] }}>
      <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap' }}>
        <Typography sx={{ fontSize: { xs: 28, md: 34 }, fontWeight: 800, color: shopPriceColor, lineHeight: 1.1 }}>{formatVnd(product.priceVnd)}</Typography>
        {product.compareAtPriceVnd !== null && <Typography sx={{ color: 'text.secondary', textDecoration: 'line-through', fontSize: 16 }}>{formatVnd(product.compareAtPriceVnd)}</Typography>}
        {discount !== null && <Box sx={{ px: 1, py: .25, borderRadius: 1, bgcolor: shopPriceColor, color: 'common.white', fontSize: 13, fontWeight: 800 }}>-{discount}%</Box>}
      </Stack>
      {discount !== null && product.priceVnd !== null && product.compareAtPriceVnd !== null
        && <Typography sx={{ mt: .75, fontSize: 14, color: shopPriceColor, fontWeight: 600 }}>Tiết kiệm {formatVnd(product.compareAtPriceVnd - product.priceVnd)}</Typography>}
      {product.priceVnd === null && <Typography sx={{ mt: .75, fontSize: 14, color: 'text.secondary' }}>Giá tùy theo số lượng và yêu cầu, nhắn Zalo để nhận báo giá.</Typography>}
    </Box>

    {product.shortDescription && <Typography sx={{ whiteSpace: 'pre-line', color: 'text.secondary', lineHeight: 1.75 }}>{product.shortDescription}</Typography>}

    {lines.length > 0 && <Box sx={{ p: 2, borderRadius: 2.5, border: '1.5px dashed', borderColor: brand[200], bgcolor: '#fffdf8' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1, color: brand[700] }}><Gift size={18} aria-hidden="true" /><Typography sx={{ fontWeight: 800, fontSize: 14 }}>Ưu đãi</Typography></Stack>
      <Stack component="ul" spacing={.75} sx={{ m: 0, pl: 2.5 }}>{lines.map(line => <Typography component="li" key={line} sx={{ fontSize: 14.5, lineHeight: 1.5 }}>{line}</Typography>)}</Stack>
    </Box>}

    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
      <ShopZaloButton settings={settings} hint={soldOut ? 'Hỏi lịch có hàng hoặc đặt trước' : undefined} sx={{ flex: '1 1 240px' }} />
      <Button component="a" href={contact.telUrl} variant="outlined" size="large" startIcon={<Phone size={18} />} sx={{ minHeight: 56, flex: '1 1 160px', fontWeight: 800, borderRadius: 2.5, borderWidth: 1.5 }}>Gọi {contact.phone}</Button>
    </Stack>

    {(settings?.highlights.length || 0) > 0 && <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}><ShopHighlights items={settings?.highlights} compact /></Box>}
  </Stack>;
}
