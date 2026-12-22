import { useState } from 'react';
import { Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  appearanceCssProblem, appearanceDevices, MAX_APPEARANCE_CSS_LENGTH, parseAppearanceCss, responsiveTextSettingsSchema, responsiveTextTargets,
  type AppearanceDevice, type ResponsiveTextSettings, type ResponsiveTextStyle, type ResponsiveTextTarget,
} from '@tinyhouse/contracts';
import { CmsPanel, CmsQueueTabs, CmsSaveBar } from '../../../../components/cms';
import { toast } from '../../../../lib/toast';
import { saveResponsiveText, websiteAppearanceKey } from '../../api/websiteAppearance';
import { homeAppearanceCopy } from '../../homeContent';
import { homeDesign } from '../../homeDesign';

const devices = {
  desktop: { label: 'Máy tính', range: 'Từ 1024 px', previewWidth: 600 },
  tablet: { label: 'Máy tính bảng', range: '640–1023 px', previewWidth: 480 },
  mobile: { label: 'Điện thoại', range: 'Dưới 640 px', previewWidth: 342 },
} as const;

const targets: Record<ResponsiveTextTarget, {
  label: string; dark: boolean; sizes: Record<AppearanceDevice, number>; weight: number; lineHeight: number; align: 'left' | 'center';
}> = {
  heroTitle: { label: 'Banner đầu trang', dark: true, sizes: { desktop: 32, tablet: 32, mobile: 22 }, weight: 800, lineHeight: 1.25, align: 'left' },
  purposeTitle: { label: 'Tầm nhìn – Sứ mệnh – Giá trị cốt lõi', dark: false, sizes: { desktop: 32, tablet: 32, mobile: 26 }, weight: 700, lineHeight: 1.25, align: 'center' },
  supportTitle: { label: 'Tiêu đề khối đăng ký hỗ trợ', dark: true, sizes: { desktop: 36, tablet: 36, mobile: 28 }, weight: 700, lineHeight: 1.25, align: 'left' },
  supportDescription: { label: 'Mô tả khối đăng ký hỗ trợ', dark: true, sizes: { desktop: 16, tablet: 16, mobile: 16 }, weight: 400, lineHeight: 1.7, align: 'left' },
};
const SNIPPETS = [
  ['Cỡ chữ', 'font-size: 28px;'], ['Màu chữ', 'color: #ffffff;'], ['Độ đậm', 'font-weight: 700;'], ['Giãn dòng', 'line-height: 1.3;'], ['Căn giữa', 'text-align: center;'],
  ['Giãn chữ', 'letter-spacing: 1px;'], ['Màu nền', 'background-color: rgba(15, 23, 42, .5);'], ['Khoảng cách', 'padding: 12px 16px;'], ['Đổ bóng chữ', 'text-shadow: 0 2px 8px rgba(0,0,0,.4);'], ['Rộng tối đa', 'max-width: 600px;'],
] as const;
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
  const problem = appearanceCssProblem(value.css);
  /** Replaces the same property instead of stacking a second line for it. */
  const insert = (line: string) => {
    const property = line.split(':')[0];
    const rest = value.css.split(';').map(part => part.trim()).filter(part => part && part.split(':')[0].trim().toLowerCase() !== property);
    patch({ css: [...rest, line.replace(/;$/, '')].map(part => `${part};`).join('\n') });
  };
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

  const isDark = definition.dark;
  return <Stack spacing={2}>
    <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>
      <CmsPanel flush>
        <CmsQueueTabs label="Thiết bị cần chỉnh" value={device} onChange={setDevice} tabs={appearanceDevices.map(key => ({ value: key,
          label: `${devices[key].label}${draft[target]?.[key]?.css || draft[target]?.[key]?.text ? ' •' : ''}` }))} />
        <Stack spacing={2} sx={{ p: 2 }}>
          <TextField label="Dòng chữ cần chỉnh" select value={target} disabled={save.isPending} onChange={event => setTarget(event.target.value as ResponsiveTextTarget)}>
            {responsiveTextTargets.map(key => <MenuItem key={key} value={key}>{targets[key].label}</MenuItem>)}
          </TextField>
          <TextField label="Nội dung" multiline minRows={2} value={value.text} disabled={save.isPending} placeholder={homeAppearanceCopy[target]}
            slotProps={{ htmlInput: { maxLength: 280 }, inputLabel: { shrink: true } }} error={value.text.split(/\r?\n/).length > 6}
            helperText="Nhấn Enter để xuống dòng. Để trống thì dùng nội dung mặc định." onChange={event => patch({ text: event.target.value })} />
          <TextField label="CSS" multiline minRows={7} value={value.css} disabled={save.isPending} error={Boolean(problem)} placeholder={'font-size: 22px;\nline-height: 1.25;'}
            slotProps={{ htmlInput: { maxLength: MAX_APPEARANCE_CSS_LENGTH, spellCheck: false }, inputLabel: { shrink: true } }}
            helperText={problem || 'Mỗi dòng một thuộc tính, kết thúc bằng dấu ;'} sx={{ '& textarea': { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 14, lineHeight: 1.6 } }}
            onChange={event => patch({ css: event.target.value })} />
          <Stack direction="row" useFlexGap sx={{ gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>Chèn nhanh</Typography>
            {SNIPPETS.map(([label, css]) => <Chip key={label} variant="outlined" label={label} disabled={save.isPending} onClick={() => insert(css)} sx={{ fontWeight: 500 }} />)}
          </Stack>
        </Stack>
      </CmsPanel>
      <CmsPanel title={`Xem trước trên ${devices[device].label.toLowerCase()}`} action={(value.css || value.text) && <Button size="small" color="secondary" disabled={save.isPending} onClick={() => patch(emptyStyle)}>Về mặc định</Button>}>
        <Box sx={{ maxWidth: devices[device].previewWidth, mx: 'auto', p: 3, borderRadius: 2, border: 1, borderColor: 'divider', overflow: 'hidden',
          bgcolor: isDark ? homeDesign.navy : 'background.paper', color: isDark ? '#fff' : 'text.primary' }}>
          <Typography sx={{ fontSize: `${definition.sizes[device]}px`, fontWeight: definition.weight, lineHeight: definition.lineHeight,
            textAlign: definition.align, whiteSpace: 'pre-line', overflowWrap: 'anywhere',
            ...(target === 'heroTitle' && { textTransform: 'uppercase' }),
            ...(target === 'purposeTitle' && { textWrap: 'balance' }), ...preview }}>
            {value.text.trim() || homeAppearanceCopy[target]}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}>Áp dụng cho màn hình {devices[device].range.toLowerCase()}</Typography>
      </CmsPanel>
    </Box>
    <CmsSaveBar dirty={draft !== saved} saving={save.isPending} onReset={() => setDraft(saved)} onSave={publish} />
  </Stack>;
}
