import { resolveWebsiteTracking, type WebsiteScriptSlot } from '@tinyhouse/contracts';
import { readWebsiteTracking } from '../features/home/api/websiteTracking';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// A GTM container remains active until the document reloads. Use its matching config
// for the whole document, including when the user returns to Home through the router.
let settingsRequest: ReturnType<typeof readWebsiteTracking> | undefined;
const trackedReceipts = new Set<string>();

function readDocumentSettings() {
  settingsRequest ??= readWebsiteTracking().catch(error => {
    settingsRequest = undefined;
    throw error;
  });
  return settingsRequest;
}

function initializeTagManager(id: string, slot: WebsiteScriptSlot) {
  if (document.querySelector(`script[data-gtm="${id}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    // gtag must push the `arguments` object itself, exactly like Google's snippet.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
  }
  // Standard GTM bootstrap event so container triggers such as "All Pages" fire.
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
  script.dataset.gtm = id;
  if (slot === 'bodyTop') document.body.prepend(script);
  else if (slot === 'bodyBottom') document.body.appendChild(script);
  else if (slot === 'footer') (document.getElementById('public-site-footer') ?? document.body).appendChild(script);
  else document.head.appendChild(script);
}

export async function loadGoogleTagManager() {
  if (typeof document === 'undefined') return;
  const { gtm } = resolveWebsiteTracking(await readDocumentSettings());
  if (gtm) initializeTagManager(gtm.id, gtm.slot);
}

/** Emit one conversion per configured action after the API confirms a Home submission. */
export async function trackLeadConversion(receiptId: string) {
  if (typeof document === 'undefined') return;
  const { gtm, conversions } = resolveWebsiteTracking(await readDocumentSettings());
  if (!gtm || !conversions.length || trackedReceipts.has(receiptId)) return;
  initializeTagManager(gtm.id, gtm.slot);
  trackedReceipts.add(receiptId);
  for (const { sendTo, value, currency } of conversions) {
    window.gtag?.('event', 'conversion', { send_to: sendTo, value, currency, transaction_id: receiptId });
  }
}
