/**
 * Public website rule (client request 2026-11-21): every link opens in a new browser tab.
 * Exceptions keep their own behaviour: same-page anchors (#…), tel:/mailto:/app deep links,
 * downloads, links that already choose a target, and elements marked `data-same-tab`.
 */
export function openInNewTab(href: string) {
  window.open(href, '_blank', 'noopener');
}

function newTabUrl(anchor: HTMLAnchorElement): URL | null {
  const raw = anchor.getAttribute('href');
  if (!raw || raw.startsWith('#')) return null;
  if (anchor.hasAttribute('download') || anchor.closest('[data-same-tab]')) return null;
  const target = anchor.getAttribute('target');
  if (target && target !== '_self') return null;
  let url: URL;
  try { url = new URL(raw, window.location.href); } catch { return null; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  const here = window.location;
  // An anchor on the current page is in-page navigation, not a link to another page.
  if (url.hash && url.origin === here.origin && url.pathname === here.pathname && url.search === here.search) return null;
  return url;
}

/**
 * Capture-phase click handler for the whole public site. It runs before React and only calls
 * preventDefault: React Router links and the listing cards skip their own navigation when the
 * event is already prevented, while side effects such as closing a menu still run.
 */
export function installNewTabLinks() {
  const onClick = (event: MouseEvent) => {
    // Modified or non-primary clicks already have native new-tab/window behaviour.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const url = newTabUrl(anchor);
    if (!url) return;
    event.preventDefault();
    openInNewTab(url.href);
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
