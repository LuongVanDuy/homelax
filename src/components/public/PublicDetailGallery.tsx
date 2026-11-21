import { useId, useState, type ReactNode } from 'react';
import { Box, ButtonBase, Paper, Stack, Typography } from '@mui/material';
import { Eye, ImageIcon, ImageOff } from 'lucide-react';
import type { Media360Item } from '@tinyhouse/contracts';
import { PublicImage } from './PublicImage';
import { PublicMedia360 } from './PublicMedia360';
import ImageLightboxModal from '../ui/media/ImageLightboxModal';

/** Always five slots (1 large + 4 small) so a room with 2–4 photos keeps a balanced frame (Feedback 3). */
const SLOTS = 5;

function EmptySlot() {
  // Neutral grey with a dashed edge reads on both the light building page and the dark room page.
  return <Box aria-hidden="true" sx={{ height: '100%', minHeight: 0, borderRadius: 2.5, bgcolor: 'rgba(128,128,128,.12)', border: '1px dashed rgba(128,128,128,.35)', display: 'grid', placeItems: 'center', color: 'rgba(128,128,128,.6)' }}>
    <ImageIcon size={22} strokeWidth={1.5} />
  </Box>;
}

/**
 * Detail-page gallery.
 * - Default: fixed 5-slot frame; missing photos become quiet placeholders on desktop.
 * - `aside` (building page): photos on the left half, the aside (map) on the right half, and the
 *   main photo shown whole (`contain`) so it is not cropped or stretched.
 */
export function PublicDetailGallery({ images: gallery, title, label, emptyLabel, media = [], actions, aside }: {
  images: string[]; title: string; label: string; emptyLabel: string; media?: Media360Item[]; actions?: ReactNode; aside?: ReactNode;
}) {
  const headingId = useId();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const visible = gallery.slice(0, SLOTS);
  const remaining = gallery.length - visible.length;
  const openImage = (index: number) => { setLightboxIndex(index); setLightboxOpen(true); };

  const tile = (image: string, index: number, sx: object, fit: 'cover' | 'contain' = 'cover') => <ButtonBase key={image + index}
    aria-label={index === 0 ? `Xem ảnh chính - ${title}` : `Xem ảnh ${index + 1} - ${title}`}
    onClick={() => openImage(index)}
    sx={{ position: 'relative', overflow: 'hidden', borderRadius: 2.5, display: 'block', minWidth: 0, ...sx }}>
    <PublicImage src={image} alt={`${title} - ảnh ${index + 1}`} priority={index === 0} fill fit={fit} />
    {index === 0 && <Stack direction="row" sx={{ position: 'absolute', left: 12, bottom: 12, gap: .75, alignItems: 'center', bgcolor: 'rgba(15,23,42,.82)', color: 'common.white', borderRadius: 99, px: 1.5, py: .75 }}>
      <Eye size={15} aria-hidden="true" />
      <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>Xem tất cả ảnh{gallery.length > 1 ? ` (${gallery.length})` : ''}</Typography>
    </Stack>}
    {index === visible.length - 1 && remaining > 0 && <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(15,23,42,.68)', color: 'common.white' }}>
      <Typography sx={{ fontSize: 18, fontWeight: 800 }}>+{remaining} ảnh</Typography>
    </Box>}
  </ButtonBase>;

  const thumbs = visible.slice(1);
  const placeholders = Array.from({ length: SLOTS - 1 - thumbs.length }, (_, index) => <Box key={`empty-${index}`} sx={{ display: { xs: 'none', md: 'block' }, minWidth: 0 }}><EmptySlot /></Box>);

  const empty = <Paper variant="outlined" sx={{ minHeight: { xs: 220, md: aside ? '100%' : 340 }, height: aside ? { md: '100%' } : undefined, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
    <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 1 }}>
      <ImageOff size={34} aria-hidden="true" />
      <Typography sx={{ fontWeight: 700 }}>{emptyLabel}</Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Ảnh sẽ hiển thị khi được cập nhật.</Typography>
    </Stack>
  </Paper>;

  const frame = aside
    ? <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, height: { md: 460 } }}>
      <Box sx={{ minWidth: 0, minHeight: 0, display: 'grid', gap: 1.25,
        gridTemplateRows: thumbs.length ? { xs: '260px auto', md: 'minmax(0, 1fr) 96px' } : { xs: '300px', md: 'minmax(0, 1fr)' } }}>
        {gallery.length === 0 ? empty : <>
          {tile(visible[0], 0, { height: '100%' }, 'contain')}
          {/* A single photo fills the half on its own; empty thumbnail slots would only add noise. */}
          {thumbs.length > 0 && <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', height: { xs: 72, md: '100%' } }}>
            {thumbs.map((image, offset) => tile(image, offset + 1, { height: '100%' }))}
            {placeholders}
          </Box>}
        </>}
      </Box>
      <Box sx={{ minWidth: 0, minHeight: { xs: 300, md: 0 }, height: { md: '100%' }, borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>{aside}</Box>
    </Box>
    : gallery.length === 0 ? empty
      : <Box sx={{ display: 'grid', gap: 1.25, minWidth: 0, borderRadius: 3, overflow: 'hidden',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
        gridTemplateRows: { xs: 'auto', md: 'repeat(2, 215px)' } }}>
        {tile(visible[0], 0, { height: { xs: 270, md: '100%' }, gridColumn: { xs: '1 / -1', md: '1 / 3' }, gridRow: { md: '1 / 3' } })}
        {thumbs.map((image, offset) => tile(image, offset + 1, { height: { xs: 130, md: '100%' } }))}
        {placeholders}
      </Box>;

  return <>
    <Box component="section" aria-labelledby={headingId} sx={{ mt: 2 }}>
      <Stack direction="row" sx={{ mb: 1.5, justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography id={headingId} component="h2" sx={{ fontSize: { xs: 20, md: 24 }, fontWeight: 800 }}>{label}</Typography>
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center', ml: 'auto' }}>
          {actions}
          <PublicMedia360 media={media} subject={title} inline />
        </Stack>
      </Stack>
      {frame}
    </Box>
    <ImageLightboxModal isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)}
      images={gallery} currentIndex={lightboxIndex} onIndexChange={setLightboxIndex} title={title} />
  </>;
}
