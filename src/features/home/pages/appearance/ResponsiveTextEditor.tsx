import { useState } from 'react';
import { Box, Button, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  appearanceDevices, MAX_APPEARANCE_CSS_LENGTH, parseAppearanceCss, responsiveTextSettingsSchema, responsiveTextTargets,
  type AppearanceDevice, type ResponsiveTextSettings, type ResponsiveTextStyle, type ResponsiveTextTarget,
} from '@tinyhouse/contracts';
import { CmsListCard } from '../../../../components/cms';
import { toast } from '../../../../lib/toast';
import { saveResponsiveText, websiteAppearanceKey } from '../../api/websiteAppearance';
import { homeAppearanceCopy } from '../../homeContent';
import { homeDesign } from '../../homeDesign';

const devices = {
  desktop: { label: 'PC', range: 'Từ 1024 px', previewWidth: 600 },
  tablet: { label: 'Tablet', range: '640–1023 px', previewWidth: 480 },
  mobile: { label: 'Mobile', range: 'Dưới 640 px', previewWidth: 342 },
} as const;

const targets: Record<ResponsiveTextTarget, {
  label: string; dark: boolean; sizes: Record<AppearanceDevice, number>; weight: number; lineHeight: number; align: 'left' | 'center';
}> = {
  heroTitle: { label: 'Banner đầu trang', dark: true, sizes: { desktop: 32, tablet: 32, mobile: 22 }, weight: 800, lineHeight: 1.25, align: 'left' },
  purposeTitle: { label: 'Tầm nhìn – Sứ mệnh – Giá trị cốt lõi', dark: false, sizes: { desktop: 32, tablet: 32, mobile: 26 }, weight: 700, lineHeight: 1.25, align: 'center' },
  supportTitle: { label: 'Tiêu đề khối đăng ký hỗ trợ', dark: true, sizes: { desktop: 36, tablet: 36, mobile: 28 }, weight: 700, lineHeight: 1.25, align: 'left' },
  supportDescription: { label: 'Mô tả khối đăng ký hỗ trợ', dark: true, sizes: { desktop: 16, tablet: 16, mobile: 16 }, weight: 400, lineHeight: 1.7, align: 'left' },
};
const emptyStyle: ResponsiveTextStyle = { text: '', css: '' };

export function ResponsiveTextEditor({ initial }: { initial: ResponsiveTextSettings }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [target, setTarget] = useState<ResponsiveTextTarget>('heroTitle');
  const [device, setDevice] = useState<AppearanceDevice>('mobile');
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: saveResponsiveText,
    onSuccess: settings => {
      setSaved(settings);
      setDraft(settings);
      void cache.invalidateQueries({ queryKey: websiteAppearanceKey });
      toast.success('Đã lưu CSS theo thiết bị.');
    },
    onError: () => toast.error('Không lưu được CSS. Vui lòng thử lại.'),
  });
  const value = draft[target]?.[device] ?? emptyStyle;
  const definition = targets[target];
  const preview = parseAppearanceCss(value.css);
  const patch = (update: Partial<ResponsiveTextStyle>) => setDraft(settings => ({
    ...settings, [target]: { ...settings[target], [device]: { ...value, ...update } },
  }));
  const publish = () => {
    const parsed = responsiveTextSettingsSchema.safeParse(draft);
    if (parsed.success) save.mutate(parsed.data);
    else {
      const issue = parsed.error.issues[0];
      const [section, viewport] = issue.path as [ResponsiveTextTarget, AppearanceDevice];
      if (targets[section] && devices[viewport]) { setTarget(section); setDevice(viewport); }
      toast.error(issue.message);
    }
  };

  return <CmsListCard sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1100 }}>
    <Stack spacing={2}>
      <TextField label="Vùng chữ trên Trang chủ" select fullWidth value={target} disabled={save.isPending}
        onChange={event => setTarget(event.target.value as ResponsiveTextTarget)} sx={{ maxWidth: 400 }}>
        {responsiveTextTargets.map(key => <MenuItem key={key} value={key}>{targets[key].label}</MenuItem>)}
      </TextField>
      <Tabs value={device} onChange={(_, selected) => setDevice(selected)} aria-label="Thiết bị cần chỉnh" variant="scrollable">
        {appearanceDevices.map(key => <Tab key={key} id={`appearance-device-${key}`} aria-controls={`appearance-css-${key}`}
          label={devices[key].label} value={key} />)}
      </Tabs>
      <Box role="tabpanel" id={`appearance-css-${device}`} aria-labelledby={`appearance-device-${device}`}
        sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        <Stack spacing={2}>
          <TextField label={`CSS – ${devices[device].label}`} multiline minRows={4} value={value.css} disabled={save.isPending}
            placeholder={'font-size: 22px;\nline-height: 1.25;\ntext-align: left;'}
            slotProps={{ htmlInput: { maxLength: MAX_APPEARANCE_CSS_LENGTH } }} error={!preview}
            helperText={preview ? 'Thuộc tính chữ, ví dụ font-size, line-height, text-align. Kết thúc mỗi dòng bằng dấu ;' : 'Kiểm tra tên thuộc tính, giá trị và dấu chấm phẩy.'}
            sx={{ '& textarea': { fontFamily: 'monospace' } }} onChange={event => patch({ css: event.target.value })} />
          <TextField label="Nội dung và ngắt dòng" multiline minRows={2} value={value.text} disabled={save.isPending}
            slotProps={{ htmlInput: { maxLength: 280 } }}
            error={value.text.split(/\r?\n/).length > 6}
            helperText="Nhấn Enter tại chỗ cần xuống dòng. Để trống để dùng nội dung mặc định."
            onChange={event => patch({ text: event.target.value })} />
          <Button sx={{ alignSelf: 'flex-start' }} disabled={save.isPending || (!value.css && !value.text)}
            onClick={() => patch(emptyStyle)}>Dùng mặc định cho {devices[device].label}</Button>
        </Stack>
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">Xem trước {devices[device].label} · {devices[device].range}</Typography>
          <Box sx={{ maxWidth: devices[device].previewWidth, width: '100%', p: 2.5, borderRadius: 2, border: 1, borderColor: 'divider',
            bgcolor: definition.dark ? homeDesign.navy : 'background.paper', color: definition.dark ? '#fff' : 'text.primary' }}>
            <Typography sx={{ fontSize: `${definition.sizes[device]}px`, fontWeight: definition.weight, lineHeight: definition.lineHeight,
              textAlign: definition.align, whiteSpace: 'pre-line', overflowWrap: 'anywhere',
              ...(target === 'heroTitle' && { textTransform: 'uppercase' }),
              ...(target === 'purposeTitle' && { textWrap: 'balance' }), ...preview }}>
              {value.text.trim() || homeAppearanceCopy[target]}
            </Typography>
          </Box>
        </Stack>
      </Box>
      <Stack direction="row" useFlexGap sx={{ gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button disabled={save.isPending || draft === saved} onClick={() => setDraft(saved)}>Hủy thay đổi</Button>
        <Button variant="contained" disabled={save.isPending || draft === saved} onClick={publish}>
          {save.isPending ? 'Đang lưu…' : 'Lưu CSS'}
        </Button>
      </Stack>
    </Stack>
  </CmsListCard>;
}
