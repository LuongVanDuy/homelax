import { useId, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { CircleHelp } from 'lucide-react';
import { Link } from 'react-router';
import { isAffiliateRole } from '@tinyhouse/contracts';
import type { CmsNavigationItem } from '../../layouts/admin/CmsShell';
import { workflowGuides } from './workflowGuides';

export function CmsWorkflowHelp({ section, title, navigation, roleCode }: {
  section: string; title: string; navigation: readonly CmsNavigationItem[]; roleCode: string;
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const guide = workflowGuides[section as keyof typeof workflowGuides];
  if (!guide) return null;
  const steps = section === 'commissionHistory' && isAffiliateRole(roleCode) ? [
    'Tìm theo tên khách hoặc mã giao dịch để kiểm tra khoản hoa hồng.',
    'Khi nút Yêu cầu rút hiển thị ở cột Việc cần làm, bấm để gửi yêu cầu.',
    'Theo dõi trạng thái duyệt và thanh toán ngay trong danh sách này.',
  ] : section === 'commissionHistory' && roleCode === 'commission_accountant' ? [
    'Tìm khoản cần đối soát hoặc chọn Bảng kê tháng để kiểm tra theo kỳ.',
    'Đối chiếu giao dịch và số tiền rồi bấm Kế toán duyệt ở cột Việc cần làm.',
    'Khi khoản đã đủ duyệt, đến kỳ chi và tiền đã chuyển, bấm Xác nhận đã thanh toán.',
  ] : guide.steps;
  const related = (guide.related ?? []).flatMap(code => {
    const item = navigation.find(entry => entry.code === code);
    return item ? [item] : [];
  });
  return <>
    <Button color="secondary" onClick={() => setOpen(true)} startIcon={<CircleHelp size={18} aria-hidden="true" />}
      aria-haspopup="dialog" sx={{ display: { xs: 'none', md: 'inline-flex' }, minHeight: 44 }}>Hướng dẫn</Button>
    <Tooltip title="Hướng dẫn thao tác">
      <IconButton aria-label="Hướng dẫn thao tác" aria-haspopup="dialog" onClick={() => setOpen(true)}
        sx={{ display: { xs: 'inline-flex', md: 'none' }, width: 44, height: 44, flexShrink: 0 }}><CircleHelp size={20} /></IconButton>
    </Tooltip>
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" aria-labelledby={titleId}>
      <DialogTitle id={titleId}>Hướng dẫn {title.toLocaleLowerCase('vi')}</DialogTitle>
      <DialogContent dividers>
        <Stack component="ol" spacing={1.5} sx={{ m: 0, pl: 2.5 }}>
          {steps.map(step => <Typography component="li" key={step}>{step}</Typography>)}
        </Stack>
        {related.length > 0 && <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2">Mục liên quan</Typography>
          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
            {related.map(item => <Button key={item.code} component={Link} to={item.path} onClick={() => setOpen(false)}>{item.label}</Button>)}
          </Stack>
        </Box>}
      </DialogContent>
      <DialogActions><Button onClick={() => setOpen(false)}>Đóng</Button></DialogActions>
    </Dialog>
  </>;
}
