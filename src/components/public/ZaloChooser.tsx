import { useEffect, useState, type MouseEvent } from 'react';
import { Box, Button, Dialog, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import { Copy, ExternalLink, Monitor, X } from 'lucide-react';
import { toast } from '../../lib/toast';
import { publicSite } from './publicSite';

const OPEN_EVENT = 'homelax:open-zalo-chooser';

/** Desktop browsers: zalo.me asks for a Zalo Web login instead of opening the chat (Feedback 3). */
function isDesktopPointer() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * onClick for any Zalo link. Phones keep the direct zalo.me link (it opens the app chat);
 * desktop opens the chooser instead of a login wall. Ctrl/⌘-click still follows the link.
 */
export function handleZaloClick(event: MouseEvent<HTMLElement>) {
  if (!isDesktopPointer() || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Mounted once in the public layout. */
export function ZaloChooser() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);
  const phone = publicSite.phone;
  const copy = async () => {
    try { await navigator.clipboard.writeText(phone); toast.success('Đã sao chép số Zalo.'); }
    catch { toast.error('Chưa sao chép được, bạn hãy ghi lại số ' + phone + '.'); }
  };
  return <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth aria-labelledby="zalo-chooser-title"
    slotProps={{ paper: { sx: { borderRadius: '20px', m: 2, width: 'calc(100% - 32px)' } } }}>
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pt: 1 }}>
      <IconButton aria-label="Đóng" onClick={() => setOpen(false)} sx={{ width: 44, height: 44 }}><X size={20} /></IconButton>
    </Box>
    <DialogContent sx={{ px: 3, pt: 0, pb: 3 }}>
      <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
        <Box component="img" src="/brands/zalo-app.svg" alt="" aria-hidden="true" sx={{ width: 56, height: 56, borderRadius: '16px' }} />
        <Typography id="zalo-chooser-title" component="h2" sx={{ fontSize: '1.25rem', fontWeight: 800 }}>Nhắn Zalo cho Homelax</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '.9375rem' }}>Chọn cách mở Zalo trên máy tính của bạn.</Typography>
      </Stack>
      <Stack sx={{ gap: 1.25, mt: 3 }}>
        <Button component="a" href={`zalo://conversation?phone=${phone}`} variant="contained" startIcon={<Monitor size={18} />} sx={{ minHeight: 48, borderRadius: '999px' }}
          onClick={() => setOpen(false)}>Mở ứng dụng Zalo trên máy tính</Button>
        <Button component="a" href={publicSite.zaloUrl} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<ExternalLink size={18} />} sx={{ minHeight: 48, borderRadius: '999px' }}
          onClick={() => setOpen(false)}>Mở Zalo trên trình duyệt</Button>
      </Stack>
      <Stack direction="row" sx={{ mt: 2.5, p: 1.5, pl: 2, borderRadius: '12px', bgcolor: 'action.hover', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: '.8125rem', color: 'text.secondary' }}>Hoặc tìm số này trên Zalo điện thoại</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: '1.125rem', letterSpacing: '.02em' }}>{phone}</Typography>
        </Box>
        <Button onClick={() => void copy()} startIcon={<Copy size={16} />} sx={{ minHeight: 44, flexShrink: 0 }}>Sao chép</Button>
      </Stack>
    </DialogContent>
  </Dialog>;
}
