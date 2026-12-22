import { useState } from 'react';
import { Alert, Button, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { CmsListCard, CmsPageHeader, CmsQueueTabs } from '../../../components/cms';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { readWebsiteAppearance, websiteAppearanceAdminKey } from '../api/websiteAppearance';
import { ReviewVideosEditor } from './appearance/ReviewVideosEditor';
import { SiteCssEditor } from './appearance/SiteCssEditor';
import { ResponsiveTextEditor } from './appearance/ResponsiveTextEditor';

export function WebsiteAppearancePage() {
  const [section, setSection] = useState<'videos' | 'text' | 'css'>('videos');
  const settings = useQuery({ queryKey: websiteAppearanceAdminKey, queryFn: () => readWebsiteAppearance(true) });
  return <Stack spacing={2}>
    <CmsPageHeader title="Giao diện & CSS" description="Chỉnh video review, chữ Trang chủ và giao diện từng trang theo thiết bị." />
    <CmsListCard><CmsQueueTabs label="Cài đặt giao diện" value={section} onChange={setSection} tabs={[
      { value: 'videos', label: 'Video review' }, { value: 'text', label: 'Chữ trên Trang chủ' }, { value: 'css', label: 'CSS toàn website' },
    ]} /></CmsListCard>
    {settings.isPending ? <LoadingState label="Đang tải cài đặt giao diện…" />
      : !settings.data ? <Alert severity="error"
        action={<Button color="inherit" onClick={() => void settings.refetch()}>Thử lại</Button>}>Không tải được cài đặt giao diện.</Alert>
        : <>
          <div hidden={section !== 'videos'}><ReviewVideosEditor initial={settings.data.homeReviewVideos} /></div>
          <div hidden={section !== 'text'}><ResponsiveTextEditor initial={settings.data.responsiveText} /></div>
          <div hidden={section !== 'css'}><SiteCssEditor initial={settings.data.siteCss} /></div>
        </>}
  </Stack>;
}
