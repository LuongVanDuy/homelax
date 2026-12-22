import { useId, type FormEventHandler, type ReactNode } from 'react';
import { Box, ButtonBase, Dialog, DialogActions, DialogContent, IconButton, Paper, Stack, Typography, useMediaQuery, useTheme, type DialogProps } from '@mui/material';
import { ChevronRight, X, type LucideIcon } from 'lucide-react';

/**
 * The one record dialog of the CMS: title and status on top, white panels on a quiet background,
 * destructive action bottom-left, the next step bottom-right.
 */
export function CmsDialog({ title, subtitle, badge, maxWidth, busy = false, plain = false, onClose, onSubmit, footerStart, footer, children }: {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  maxWidth?: DialogProps['maxWidth'];
  busy?: boolean;
  /** Short forms sit directly on white; records with several panels keep the quiet background. */
  plain?: boolean;
  /** Turns the whole dialog into a form, so the header and footer stay in view while fields scroll. */
  onSubmit?: FormEventHandler<HTMLElement>;
  onClose: () => void;
  footerStart?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return <Dialog open fullWidth fullScreen={phone} maxWidth={maxWidth ?? (plain ? 'sm' : 'lg')} onClose={busy ? undefined : onClose} aria-labelledby={titleId}
    slotProps={onSubmit ? { paper: { component: 'form', noValidate: true, 'aria-busy': busy, onSubmit } as NonNullable<DialogProps['slotProps']>['paper'] } : undefined}>
    <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.5, pl: 3, pr: 2, py: 2 }}>
      <Box sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>
        <Stack direction="row" useFlexGap sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography id={titleId} component="h2" sx={{ fontSize: 18, fontWeight: 700, lineHeight: 1.4, overflowWrap: 'anywhere' }}>{title}</Typography>
          {badge}
        </Stack>
        {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{subtitle}</Typography>}
      </Box>
      <IconButton onClick={onClose} disabled={busy} aria-label="Đóng" sx={{ width: 40, height: 40 }}><X size={20} /></IconButton>
    </Stack>
    <DialogContent dividers sx={{ p: { xs: 2, sm: 3 }, bgcolor: plain ? 'background.paper' : 'background.default' }}>{children}</DialogContent>
    {(footer || footerStart) && <DialogActions>
      {footerStart}
      <Box sx={{ flex: 1 }} />
      {footer}
    </DialogActions>}
  </Dialog>;
}

/** Main column for work, side column for context; one column on small screens. */
export function CmsDialogColumns({ main, side }: { main: ReactNode; side: ReactNode }) {
  return <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.6fr) minmax(300px, 1fr)' } }}>
    <Stack spacing={2} useFlexGap sx={{ minWidth: 0 }}>{main}</Stack>
    <Stack spacing={2} useFlexGap sx={{ minWidth: 0 }}>{side}</Stack>
  </Box>;
}

export function CmsPanel({ title, action, flush = false, children }: {
  title?: ReactNode; action?: ReactNode; flush?: boolean; children: ReactNode;
}) {
  return <Paper variant="outlined" component="section" sx={{ borderRadius: '12px', overflow: 'hidden' }}>
    {title && <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, minHeight: 48, pl: 2, pr: action ? 1 : 2 }}>
      <Typography component="h3" sx={{ fontSize: 14, fontWeight: 700 }}>{title}</Typography>
      {action}
    </Stack>}
    <Box sx={flush ? undefined : { px: 2, pb: 2, pt: title ? 0 : 2 }}>{children}</Box>
  </Paper>;
}

/** Label left, value right; empty values are left out instead of filling the dialog with dashes. */
export function CmsFacts({ items }: { items: ReadonlyArray<{ label: string; value?: ReactNode }> }) {
  const shown = items.filter(({ value }) => value !== undefined && value !== null && value !== '' && value !== false);
  return <Box component="dl" sx={{ m: 0, display: 'grid', rowGap: 1.25 }}>
    {shown.map(({ label, value }) => <Box key={label} sx={{ display: 'grid', gridTemplateColumns: '104px minmax(0, 1fr)', columnGap: 1.5 }}>
      <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{value}</Typography>
    </Box>)}
  </Box>;
}

/** A whole row that opens another record on top of the current dialog. */
export function CmsLinkRow({ icon: Icon, title, caption, trailing, onClick, divider = false }: {
  icon: LucideIcon; title: ReactNode; caption?: ReactNode; trailing?: ReactNode; onClick?: () => void; divider?: boolean;
}) {
  const content = <>
    <Box sx={{ width: 36, height: 36, flexShrink: 0, borderRadius: '10px', display: 'grid', placeItems: 'center', bgcolor: 'background.default', color: 'text.secondary' }}>
      <Icon size={18} aria-hidden="true" />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{title}</Typography>
      {caption && <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{caption}</Typography>}
    </Box>
    {trailing}
    {onClick && <Box sx={{ display: 'flex', color: 'text.secondary' }}><ChevronRight size={18} aria-hidden="true" /></Box>}
  </>;
  const sx = { display: 'flex', width: '100%', alignItems: 'center', gap: 1.5, px: 2, py: 1.25, minHeight: 60, textAlign: 'left',
    ...(divider && { borderTop: 1, borderColor: 'divider' }) } as const;
  return onClick
    ? <ButtonBase onClick={onClick} sx={{ ...sx, '&:hover, &:focus-visible': { bgcolor: 'action.hover' } }}>{content}</ButtonBase>
    : <Box sx={sx}>{content}</Box>;
}

/** First photo large, the rest as thumbnails; the overflow is counted instead of silently dropped. */
export function CmsPhotoGrid({ images, max = 9 }: { images: readonly string[]; max?: number }) {
  if (!images.length) return <Typography variant="body2" color="text.secondary">Chưa có ảnh.</Typography>;
  const shown = images.slice(0, max);
  return <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' } }}>
    {shown.map((image, index) => <Box key={image + index} component="a" href={image} target="_blank" rel="noopener noreferrer" aria-label={`Mở ảnh ${index + 1}`}
      sx={{ position: 'relative', display: 'block', overflow: 'hidden', borderRadius: '10px', aspectRatio: '4 / 3', bgcolor: 'background.default',
        ...(index === 0 && { gridColumn: 'span 2', gridRow: { sm: 'span 2' } }) }}>
      <Box component="img" src={image} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      {index === max - 1 && images.length > max && <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(15, 23, 42, .6)', color: '#fff', fontWeight: 700 }}>+{images.length - max}</Box>}
    </Box>)}
  </Box>;
}
