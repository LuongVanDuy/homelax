import type { ReactNode } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';

/** Shared footer of long forms: quiet choice left of the main one, always within reach. */
export function CmsActionBar({ sticky = true, raised = false, children }: { sticky?: boolean; raised?: boolean; children: ReactNode }) {
  return <Paper variant="outlined" sx={{ position: { xs: sticky ? 'sticky' : 'static', sm: 'sticky' }, bottom: 12, zIndex: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 1, px: 2, py: 1.25, borderRadius: '12px', boxShadow: raised ? 3 : 0 }}>{children}</Paper>;
}

/** Stays in view on long settings pages and says plainly whether anything is unsaved. */
export function CmsSaveBar({ dirty, saving, onReset, onSave, saveLabel = 'Lưu thay đổi', disabled = false, children }: {
  dirty: boolean; saving: boolean; onReset: () => void; onSave?: () => void; saveLabel?: string; disabled?: boolean; children?: ReactNode;
}) {
  return <CmsActionBar sticky={dirty} raised={dirty}>
    <Typography variant="body2" color="text.secondary" role="status" sx={{ width: { xs: '100%', sm: 'auto' } }}>{dirty ? 'Có thay đổi chưa lưu' : 'Đã lưu mọi thay đổi'}</Typography>
    <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }} />
    {children}
    <Button variant="outlined" color="secondary" disabled={!dirty || saving} onClick={onReset} sx={{ flex: { xs: 1, sm: 'none' } }}>Bỏ thay đổi</Button>
    <Button variant="contained" type={onSave ? 'button' : 'submit'} disabled={!dirty || saving || disabled} onClick={onSave} sx={{ flex: { xs: 1, sm: 'none' } }}>{saving ? 'Đang lưu…' : saveLabel}</Button>
  </CmsActionBar>;
}
