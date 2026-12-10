import { useState } from 'react';
import { Alert, Button, Stack, Tab, Tabs } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { CmsPageHeader } from '../../../components/cms';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { readWebsiteAppearance, websiteAppearanceAdminKey } from '../api/websiteAppearance';
import { ReviewVideosEditor } from './appearance/ReviewVideosEditor';
import { ResponsiveTextEditor } from './appearance/ResponsiveTextEditor';

export function WebsiteAppearancePage() {
  const [section, setSection] = useState<'videos' | 'text'>('videos');
  const settings = useQuery({ queryKey: websiteAppearanceAdminKey, queryFn: () => readWebsiteAppearance(true) });
  return <Stack spacing={2}>
    <CmsPageHeader title="Giao diện website" description="Quản lý video review và hiển thị chữ trên Trang chủ." />
    <Tabs value={section} onChange={(_, value) => setSection(value)} aria-label="Cài đặt giao diện" variant="scrollable">
      <Tab value="videos" label="Video review" id="appearance-tab-videos" aria-controls="appearance-panel-videos" />
      <Tab value="text" label="CSS theo thiết bị" id="appearance-tab-text" aria-controls="appearance-panel-text" />
    </Tabs>
    {settings.isPending ? <LoadingState label="Đang tải cài đặt giao diện…" />
      : !settings.data ? <Alert severity="error"
        action={<Button color="inherit" onClick={() => void settings.refetch()}>Thử lại</Button>}>Không tải được cài đặt giao diện.</Alert>
        : <>
          <div role="tabpanel" id="appearance-panel-videos" aria-labelledby="appearance-tab-videos" hidden={section !== 'videos'}>
            <ReviewVideosEditor initial={settings.data.homeReviewVideos} />
          </div>
          <div role="tabpanel" id="appearance-panel-text" aria-labelledby="appearance-tab-text" hidden={section !== 'text'}>
            <ResponsiveTextEditor initial={settings.data.responsiveText} />
          </div>
        </>}
  </Stack>;
}
