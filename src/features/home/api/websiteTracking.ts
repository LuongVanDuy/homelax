import { websiteTrackingSchema, type WebsiteTrackingSettings } from '@tinyhouse/contracts';
import { ApiClient } from '../../../services/apiClient';

const endpoint = '/v2/website-tracking';

export const websiteTrackingKey = ['website-tracking'];

export async function readWebsiteTracking() {
  // Public tracking must still initialize when the initial auth refresh ends an anonymous session.
  const response = await fetch(`/api${endpoint}`, { credentials: 'omit', signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error('Không tải được cấu hình theo dõi.');
  return websiteTrackingSchema.parse(await response.json());
}

export async function saveWebsiteTracking(settings: WebsiteTrackingSettings) {
  return websiteTrackingSchema.parse(await ApiClient.put(endpoint, settings));
}
