import { useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, Switch, TextField, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Pencil, Play, Plus, Trash2, Upload } from 'lucide-react';
import { MAX_REVIEW_VIDEOS, reviewVideoSchema, reviewVideosSchema, type ReviewVideo } from '@tinyhouse/contracts';
import { CmsListCard } from '../../../../components/cms';
import { ApiClient } from '../../../../services/apiClient';
import { toast } from '../../../../lib/toast';
import { compressImageClientSide } from '../../../../utils/imageCompressor';
import { saveReviewVideos, websiteAppearanceKey } from '../../api/websiteAppearance';
import { reviewCover } from '../../homeAppearance';
import { homeKocVideos } from '../../homeContent';

const blank: ReviewVideo = { title: '', creator: '', url: '', cover: '', enabled: true };

export function ReviewVideosEditor({ initial }: { initial: ReviewVideo[] | null }) {
  const [saved, setSaved] = useState<readonly ReviewVideo[]>(initial ?? homeKocVideos.videos);
  const [items, setItems] = useState(saved);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: saveReviewVideos,
    onSuccess: videos => {
      setSaved(videos);
      setItems(videos);
      void cache.invalidateQueries({ queryKey: websiteAppearanceKey });
      toast.success('Đã lưu video review.');
    },
    onError: () => toast.error('Không lưu được video review. Vui lòng thử lại.'),
  });
  const move = (from: number, to: number) => setItems(list => {
    const next = [...list];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  });
  const publish = () => {
    const parsed = reviewVideosSchema.safeParse(items);
    if (parsed.success) save.mutate(parsed.data);
    else toast.error(parsed.error.issues[0].message);
  };

  return <CmsListCard sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1100 }}>
    <Stack spacing={2}>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography variant="h6" component="h2">Video trên Trang chủ</Typography>
          <Typography variant="body2" color="text.secondary">Khách bấm thẻ video để mở TikTok hoặc YouTube.</Typography>
        </Box>
        <Button variant="outlined" startIcon={<Plus size={18} />} disabled={save.isPending || items.length >= MAX_REVIEW_VIDEOS}
          onClick={() => setEditing('new')}>Thêm video</Button>
      </Stack>
      {!items.length && <Alert severity="info">Khối video sẽ ẩn trên Trang chủ khi danh sách trống.</Alert>}
      <Stack component="ul" spacing={1} sx={{ listStyle: 'none', pl: 0, m: 0 }}>
        {items.map((video, index) => <Box component="li" key={video.url} sx={{
          p: 1.25, border: 1, borderColor: 'divider', borderRadius: 2,
          display: 'grid', gridTemplateColumns: { xs: '48px minmax(0, 1fr)', sm: '48px minmax(0, 1fr) auto' }, gap: 1.25, alignItems: 'center',
        }}>
          <Box sx={{ width: 48, height: 54, overflow: 'hidden', borderRadius: 1, display: 'grid', placeItems: 'center', bgcolor: 'secondary.main', color: 'white' }}>
            {reviewCover(video) ? <Box component="img" src={reviewCover(video)} alt="" loading="lazy" referrerPolicy="no-referrer"
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Play size={20} />}
          </Box>
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{video.title}</Typography>
            {video.creator && <Typography variant="caption" color="text.secondary">{video.creator}</Typography>}
          </Box>
          <Stack direction="row" sx={{ alignItems: 'center', gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
            <Switch checked={video.enabled} disabled={save.isPending} slotProps={{ input: { 'aria-label': `Hiển thị ${video.title}` } }}
              onChange={(_, enabled) => setItems(list => list.map((item, i) => i === index ? { ...item, enabled } : item))} />
            <IconButton aria-label="Đưa video lên" onClick={() => move(index, index - 1)} disabled={save.isPending || index === 0}><ArrowUp size={18} /></IconButton>
            <IconButton aria-label="Đưa video xuống" onClick={() => move(index, index + 1)} disabled={save.isPending || index === items.length - 1}><ArrowDown size={18} /></IconButton>
            <IconButton aria-label="Sửa video" onClick={() => setEditing(index)} disabled={save.isPending}><Pencil size={18} /></IconButton>
            <IconButton aria-label="Xóa video khỏi danh sách" onClick={() => setItems(list => list.filter((_, i) => i !== index))} disabled={save.isPending}><Trash2 size={18} /></IconButton>
          </Stack>
        </Box>)}
      </Stack>
      <Stack direction="row" useFlexGap sx={{ gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button disabled={save.isPending || items === saved} onClick={() => setItems(saved)}>Hủy thay đổi</Button>
        <Button variant="contained" disabled={save.isPending || items === saved} onClick={publish}>{save.isPending ? 'Đang lưu…' : 'Lưu video'}</Button>
      </Stack>
    </Stack>
    {editing !== null && <ReviewVideoDialog video={editing === 'new' ? blank : items[editing]} adding={editing === 'new'}
      isDuplicate={url => items.some((item, index) => item.url === url && index !== editing)}
      onClose={() => setEditing(null)} onApply={video => {
        setItems(list => editing === 'new' ? [...list, video] : list.map((item, index) => index === editing ? video : item));
        setEditing(null);
      }} />}
  </CmsListCard>;
}

function ReviewVideoDialog({ video, adding, isDuplicate, onClose, onApply }: {
  video: ReviewVideo; adding: boolean; isDuplicate: (url: string) => boolean;
  onClose: () => void; onApply: (video: ReviewVideo) => void;
}) {
  const [draft, setDraft] = useState(video);
  const [failure, setFailure] = useState('');
  const upload = useMutation({
    mutationFn: async ({ file }: { file: File }) => {
      const { base64 } = await compressImageClientSide(file, { maxDimension: 900, quality: 0.8 });
      return await ApiClient.post('/v2/upload', { image: base64, fileName: file.name }) as { url: string };
    },
    onSuccess: image => setDraft(current => ({ ...current, cover: image.url })),
    onError: () => setFailure('Không tải được ảnh. Kiểm tra định dạng ảnh và thử lại.'),
  });
  const apply = () => {
    const parsed = reviewVideoSchema.safeParse(draft);
    if (!parsed.success) return setFailure(parsed.error.issues[0].message);
    if (isDuplicate(parsed.data.url)) return setFailure('Liên kết video này đã có trong danh sách.');
    onApply(parsed.data);
  };
  return <Dialog open onClose={upload.isPending ? undefined : onClose} aria-labelledby="review-video-editor" fullWidth maxWidth="sm">
    <Box component="form" noValidate onSubmit={event => { event.preventDefault(); apply(); }}>
      <DialogTitle id="review-video-editor">{adding ? 'Thêm video review' : 'Sửa video review'}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          {failure && <Alert severity="error">{failure}</Alert>}
          <TextField autoFocus fullWidth required label="Liên kết TikTok hoặc YouTube" value={draft.url}
            onChange={event => { setFailure(''); setDraft({ ...draft, url: event.target.value }); }} />
          <TextField fullWidth required label="Tiêu đề" value={draft.title}
            onChange={event => { setFailure(''); setDraft({ ...draft, title: event.target.value }); }} />
          <TextField fullWidth label="Người review" value={draft.creator}
            onChange={event => setDraft({ ...draft, creator: event.target.value })} />
          <TextField fullWidth label="Liên kết ảnh bìa" value={draft.cover} disabled={upload.isPending}
            onChange={event => setDraft({ ...draft, cover: event.target.value })} />
          <Button component="label" disabled={upload.isPending} startIcon={<Upload size={18} />} sx={{ alignSelf: 'flex-start' }}>
            {upload.isPending ? 'Đang tải ảnh…' : 'Tải ảnh bìa'}
            <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
              const file = event.target.files?.[0];
              if (file) { setFailure(''); upload.mutate({ file }); }
              event.target.value = '';
            }} />
          </Button>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={upload.isPending} onClick={onClose}>Hủy</Button>
        <Button type="submit" variant="contained" disabled={upload.isPending}>Áp dụng</Button>
      </DialogActions>
    </Box>
  </Dialog>;
}
