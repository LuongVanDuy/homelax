import { siteCssSchema, type SiteCss, responsiveTextSettingsSchema, reviewVideosSchema, websiteAppearanceSchema, type ResponsiveTextSettings, type ReviewVideo } from '@tinyhouse/contracts';
import { useQuery } from '@tanstack/react-query';
import { initialAppearance } from './pageSettings';
import { ApiClient } from '../../../services/apiClient';

const endpoint = '/v2/website-appearance';
export const websiteAppearanceKey = ['website-appearance'];
export const websiteAppearanceAdminKey = [...websiteAppearanceKey, 'admin'];

export async function readWebsiteAppearance(admin = false) {
  return websiteAppearanceSchema.parse(await ApiClient.get(admin ? endpoint + '/admin' : endpoint, { bypassCache: true }));
}

export function useWebsiteAppearanceQuery() {
  return useQuery({ queryKey: websiteAppearanceKey, queryFn: () => readWebsiteAppearance(), ...initialAppearance });
}

export async function saveReviewVideos(videos: ReviewVideo[]) {
  return reviewVideosSchema.parse(await ApiClient.put(endpoint + '/review-videos', videos));
}

export async function saveResponsiveText(settings: ResponsiveTextSettings) {
  return responsiveTextSettingsSchema.parse(await ApiClient.put(endpoint + '/responsive-text', settings));
}

export async function saveSiteCss(css: SiteCss) {
  return siteCssSchema.parse(await ApiClient.put(endpoint + '/site-css', css));
}
