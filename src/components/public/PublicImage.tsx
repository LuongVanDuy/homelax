import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { ImageOff } from 'lucide-react';
import { getTransformedImageUrl } from '../../utils/imageTransformer';

/**
 * `fit="contain"` shows the whole photo without cropping (Feedback 3: building photos were cut);
 * a blurred copy of the same image fills the letterbox so the tile never shows empty bars.
 */
export function PublicImage({ src, alt, priority = false, aspectRatio = '4 / 3', fill = false, fit = 'cover' }: { src?: string; alt: string; priority?: boolean; aspectRatio?: string; fill?: boolean; fit?: 'cover' | 'contain' }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const image = src ? getTransformedImageUrl(src, { variant: fit === 'contain' ? 'detail' : 'thumbnail' }) : '';
  return <Box sx={{ position: 'relative', aspectRatio: fill ? 'auto' : aspectRatio, width: '100%', height: fill ? '100%' : 'auto', bgcolor: 'background.default', overflow: 'hidden' }}>
    {image && failedSrc !== image && fit === 'contain' && <Box component="img" src={image} alt="" aria-hidden="true" loading={priority ? 'eager' : 'lazy'} decoding="async"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(.85)', transform: 'scale(1.15)' }} />}
    {image && failedSrc !== image ? <Box component="img" src={image} alt={alt}
      loading={priority ? 'eager' : 'lazy'} decoding="async"
      onError={() => setFailedSrc(image)}
      sx={{ position: 'relative', width: '100%', height: '100%', objectFit: fit, display: 'block' }} />
      : <Box role="img" aria-label={`Chưa có ảnh: ${alt}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, color: 'text.secondary' }}>
        <ImageOff size={28} aria-hidden="true" />
        <Typography variant="body2">Chưa có ảnh</Typography>
      </Box>}
  </Box>;
}
