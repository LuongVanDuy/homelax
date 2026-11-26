import { useId } from 'react';
import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { X } from 'lucide-react';
import { PublicIntakeForm } from './PublicIntakeForm';

export function PublicConsultationDialog({ open, onClose, onSubmitted }: {
  open: boolean;
  onClose: () => void;
  onSubmitted?: (receiptId: string) => void;
}) {
  const titleId = useId();
  const title = 'Đăng ký tư vấn';
  return <Dialog open={open} onClose={onClose} keepMounted fullWidth maxWidth="sm" aria-labelledby={titleId}
    slotProps={{ paper: { sx: { m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' } } } }}>
    <DialogTitle id={titleId} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, py: 1, px: { xs: 2, sm: 3 }, fontWeight: 700 }}>
      {title}
      <IconButton aria-label="Đóng tư vấn" onClick={onClose} sx={{ width: 44, height: 44 }}>
        <X size={20} aria-hidden="true" />
      </IconButton>
    </DialogTitle>
    <DialogContent dividers sx={{ p: { xs: 2, sm: 3 }, '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': { height: 44 } }}>
      <PublicIntakeForm kind="general_contact" consultation appearance="feature" title={title} showHeader={false} onSubmitted={onSubmitted} />
    </DialogContent>
  </Dialog>;
}
