/**
 * Google Tag Manager + Google Ads lead conversion supplied by the client on 2026-11-21.
 * Loaded from the Home page only (as requested). The conversion snippet is meant for the page
 * after a lead form is sent, so it fires on a successful Home quick-support submission instead
 * of on every page view (which would count each visit as a lead).
 */
const GTM_ID = 'GTM-NNR4P2SG';
const LEAD_CONVERSION = { send_to: 'AW-18444346384/BlqACNLElLwdEJDI-dpE', value: 1.0, currency: 'VND' } as const;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    // gtag must push the `arguments` object itself, exactly like Google's snippet.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
  }
}

/** Idempotent: safe to call on every Home mount; adds the GTM script once per page load. */
export function loadGoogleTagManager() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  ensureGtag();
  if (document.querySelector(`script[data-gtm="${GTM_ID}"]`)) return;
  // Standard GTM bootstrap event so container triggers such as "All Pages" fire.
  window.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  script.dataset.gtm = GTM_ID;
  document.head.appendChild(script);
}

/** Google Ads "Lượt gửi biểu mẫu khách hàng tiềm năng" conversion. */
export function trackLeadConversion() {
  if (typeof window === 'undefined') return;
  loadGoogleTagManager();
  window.gtag?.('event', 'conversion', LEAD_CONVERSION);
}
