import { websiteTrackingSchema, type WebsiteTrackingSettings } from '@tinyhouse/contracts';
import { ApiClient } from '../../../services/apiClient';

const endpoint = '/v2/website-tracking';

export const websiteTrackingKey = ['website-tracking'];

export async function readWebsiteTracking() {
  return websiteTrackingSchema.parse(await ApiClient.get(endpoint, { bypassCache: true }));
}

export async function saveWebsiteTracking(settings: WebsiteTrackingSettings) {
  return websiteTrackingSchema.parse(await ApiClient.put(endpoint, settings));
}
