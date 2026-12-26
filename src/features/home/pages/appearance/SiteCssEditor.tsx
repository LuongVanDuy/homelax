import { useEffect, useRef, useState } from 'react';
import { Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { ExternalLink } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MAX_SITE_CSS_LENGTH, SHOP_PUBLIC_NAME, siteCssDevices, siteCssProblem, siteCssSchema, type SiteCss, type SiteCssDevice } from '@tinyhouse/contracts';
import { CmsPanel, CmsQueueTabs, CmsSaveBar } from '../../../../components/cms';
import { openCssPreview, publishCssDraft } from '../../../../components/public/siteCssPreview';
import { toast } from '../../../../lib/toast';
import { saveSiteCss, websiteAppearanceKey } from '../../api/websiteAppearance';

const DEVICES: Record<SiteCssDevice, { label: string; hint: string }> = {
  all: { label: 'Mọi thiết bị', hint: 'Áp dụng cho máy tính, máy tính bảng và điện thoại.' },
  desktop: { label: 'Máy tính', hint: 'Màn hình từ 1024 px. Ghi đè phần Mọi thiết bị.' },
  tablet: { label: 'Máy tính bảng', hint: 'Màn hình 640 đến 1023 px. Ghi đè phần Mọi thiết bị.' },
  mobile: { label: 'Điện thoại', hint: 'Màn hình dưới 640 px. Ghi đè phần Mọi thiết bị.' },
};

const PAGES = [
  ['/', 'Trang chủ', 'trang-chu'], ['/tim-phong', 'Tìm phòng', 'tim-phong'], ['/gian-hang', SHOP_PUBLIC_NAME, 'gian-hang'],
  ['/chu-nha', 'Chủ nhà', 'chu-nha'], ['/cong-tac-vien', 'Cộng tác viên', 'cong-tac-vien'], ['/tin-tuc', 'Tin tức', 'tin-tuc'],
  ['/ve-chung-toi', 'Về chúng tôi', 've-chung-toi'], ['/lien-he', 'Liên hệ', 'lien-he'],
] as const;

const AREAS = [
  { group: 'Dùng chung', items: [
    ['Đầu trang (menu)', '[data-section="header"]'], ['Chân trang', '[data-section="footer"]'], ['Toàn bộ nội dung', '#public-main'],
    ['Mọi nút chính', '#public-main .MuiButton-contained'], ['Mọi tiêu đề lớn', '#public-main h2'],
  ] },
  { group: 'Trang chủ', items: [
    ['Banner đầu trang', '[data-section="hero"]'], ['Về Homelax', '[data-section="about"]'], ['Vì sao chọn Homelax', '[data-section="why"]'],
    ['Báo chí', '[data-section="press"]'], ['Video review', '[data-section="videos"]'], ['Tòa còn phòng', '[data-section="buildings"]'], ['Đăng ký hỗ trợ', '[data-section="support"]'],
  ] },
  { group: 'Từng trang', items: [...PAGES.slice(1).map(([, label, key]) => [label, `[data-page="${key}"] #public-main`]), ['Chi tiết tòa', '[data-page="toa-nha"] #public-main'], ['Chi tiết phòng', '[data-page="phong"] #public-main']] },
] as const;

const RECIPES = [
  ['Cỡ chữ', 'font-size: 18px;'], ['Màu chữ', 'color: #0f172a;'], ['Màu nền', 'background-color: #ffffff;'], ['Căn giữa', 'text-align: center;'],
  ['Khoảng cách trong', 'padding: 32px 16px;'], ['Khoảng cách ngoài', 'margin-top: 24px;'], ['Bo góc', 'border-radius: 12px;'],
  ['Đổ bóng', 'box-shadow: 0 8px 24px rgba(15, 23, 42, .12);'], ['Ẩn vùng này', 'display: none;'],
] as const;

export function SiteCssEditor({ initial }: { initial: SiteCss }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [device, setDevice] = useState<SiteCssDevice>('all');
  const [page, setPage] = useState('/');
  const input = useRef<HTMLTextAreaElement>(null);
  const cache = useQueryClient();
  const dirty = siteCssDevices.some((key) => draft[key] !== saved[key]);
  const problem = siteCssProblem(draft[device]);
  const invalid = siteCssDevices.find((key) => siteCssProblem(draft[key]));

  // An open preview window repaints as the draft changes.
  useEffect(() => { publishCssDraft(draft); }, [draft]);

  const save = useMutation({
    mutationFn: saveSiteCss,
    onSuccess: (css) => {
      setSaved(css);
      setDraft(css);
      void cache.invalidateQueries({ queryKey: websiteAppearanceKey });
      toast.success('Đã lưu CSS. Khách thấy thay đổi khi tải lại trang.');
    },
    onError: () => toast.error('Không lưu được CSS. Vui lòng thử lại.'),
  });
  const publish = () => {
    if (invalid) { setDevice(invalid); toast.error(siteCssProblem(draft[invalid]) || 'CSS chưa hợp lệ.'); return; }
    save.mutate(siteCssSchema.parse(draft));
  };

  const update = (value: string, caret?: number) => {
    setDraft((current) => ({ ...current, [device]: value }));
    if (caret !== undefined) requestAnimationFrame(() => { input.current?.focus(); input.current?.setSelectionRange(caret, caret); });
  };
  const addArea = (selector: string) => {
    const before = draft[device].trimEnd();
    const start = `${before}${before ? '\n\n' : ''}${selector} {\n  `;
    update(`${start}\n}\n`, start.length);
  };
  const addRecipe = (declaration: string) => {
    const css = draft[device];
    const caret = input.current?.selectionStart ?? css.length;
    const inside = css.slice(0, caret).split('{').length > css.slice(0, caret).split('}').length;
    if (!inside) { toast.info('Chọn một vùng trước, rồi đặt con trỏ giữa hai dấu { }.'); return; }
    const head = css.slice(0, caret);
    const text = `${/\n\s*$/.test(head) ? '' : '\n  '}${declaration}\n  `;
    update(head + text + css.slice(caret).replace(/^\s*\n/, ''), head.length + text.length);
  };
  const preview = () => {
    publishCssDraft(draft);
    if (!openCssPreview(device, page)) toast.error('Trình duyệt đang chặn cửa sổ xem trước. Hãy cho phép cửa sổ bật lên.');
  };

  return <Stack spacing={2}>
    <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' } }}>
      <CmsPanel flush>
        <CmsQueueTabs label="Thiết bị áp dụng CSS" value={device} onChange={setDevice}
          tabs={siteCssDevices.map((key) => ({ value: key, label: `${DEVICES[key].label}${draft[key].trim() ? ' •' : ''}` }))} />
        <Stack spacing={1.5} sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">{DEVICES[device].hint}</Typography>
          <TextField multiline minRows={18} maxRows={32} value={draft[device]} disabled={save.isPending} inputRef={input}
            placeholder={'[data-section="hero"] h1 {\n  font-size: 40px;\n  color: #ffffff;\n}'} error={Boolean(problem)}
            helperText={problem || `${draft[device].length.toLocaleString('vi-VN')} / ${MAX_SITE_CSS_LENGTH.toLocaleString('vi-VN')} ký tự`}
            onChange={(event) => update(event.target.value)}
            slotProps={{ htmlInput: { 'aria-label': `CSS cho ${DEVICES[device].label}`, spellCheck: false, autoCapitalize: 'off', maxLength: MAX_SITE_CSS_LENGTH } }}
            sx={{ '& textarea': { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 14, lineHeight: 1.65, tabSize: 2 } }} />
          <Stack direction="row" useFlexGap sx={{ gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>Chèn nhanh</Typography>
            {RECIPES.map(([label, css]) => <Chip key={label} variant="outlined" label={label} onMouseDown={(event) => event.preventDefault()}
              onClick={() => addRecipe(css)} sx={{ fontWeight: 500 }} />)}
          </Stack>
        </Stack>
      </CmsPanel>
      <CmsPanel title="Chọn vùng cần chỉnh">
        <Stack spacing={2}>
          {AREAS.map(({ group, items }) => <Box key={group}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>{group}</Typography>
            <Stack direction="row" useFlexGap sx={{ gap: 0.75, flexWrap: 'wrap' }}>
              {items.map(([label, selector]) => <Chip key={selector} variant="outlined" title={selector} label={label} onClick={() => addArea(selector)} sx={{ fontWeight: 500 }} />)}
            </Stack>
          </Box>)}
          <Typography variant="caption" color="text.secondary">
            Viết thêm sau tên vùng để chọn phần nhỏ hơn, ví dụ h1, h2, p, a, img hoặc .MuiButton-root. Nếu chưa ăn, thêm !important trước dấu chấm phẩy.
          </Typography>
        </Stack>
      </CmsPanel>
    </Box>
    <CmsSaveBar dirty={dirty} saving={save.isPending} onReset={() => setDraft(saved)} onSave={publish} saveLabel="Lưu CSS">
      <TextField select size="small" value={page} onChange={(event) => setPage(event.target.value)} sx={{ width: 170 }} slotProps={{ htmlInput: { 'aria-label': 'Trang xem trước' } }}>
        {PAGES.map(([path, label]) => <MenuItem key={path} value={path}>{label}</MenuItem>)}
      </TextField>
      <Button variant="outlined" color="secondary" endIcon={<ExternalLink size={16} />} onClick={preview}>Xem trước</Button>
    </CmsSaveBar>
  </Stack>;
}
