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

function initializeTagManager(id: string) {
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
  document.head.appendChild(script);
}

export async function loadGoogleTagManager() {
  if (typeof document === 'undefined') return;
  const { gtmId } = await readDocumentSettings();
  if (gtmId) initializeTagManager(gtmId);
}

/** Emit one conversion per configured action after the API confirms a Home submission. */
export async function trackLeadConversion(receiptId: string) {
  if (typeof document === 'undefined') return;
  const { gtmId, conversions } = await readDocumentSettings();
  if (!gtmId || !conversions.length || trackedReceipts.has(receiptId)) return;
  initializeTagManager(gtmId);
  trackedReceipts.add(receiptId);
  for (const { sendTo, value, currency } of conversions) {
    window.gtag?.('event', 'conversion', { send_to: sendTo, value, currency, transaction_id: receiptId });
  }
}
