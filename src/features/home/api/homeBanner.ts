import { homeBannerSchema } from '@tinyhouse/contracts';
import { ApiClient } from '../../../services/apiClient';

export const homeBannerKey = ['home-banner'];
export const readHomeBanner = async () => homeBannerSchema.parse(await ApiClient.get('/v2/home-banner', { bypassCache: true }));
