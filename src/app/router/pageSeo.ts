import { canonicalPath, ROBOTS_INDEX, ROBOTS_NOINDEX } from '@tinyhouse/contracts';

// The server already wrote exact tags for the page that was opened, including whether a listing still exists.
let serverPath = typeof document !== 'undefined' && document.querySelector('meta[name="robots"]') ? window.location.pathname.toLowerCase() : null;

function headTag(selector: string, create: () => HTMLElement) {
  const existing = document.head.querySelector<HTMLElement>(selector);
  if (existing) return existing;
  const tag = create();
  document.head.append(tag);
  return tag;
}

/** Keeps one canonical and one robots tag in step with in-app navigation. */
export function applyPageSeo(pathname: string) {
  if (pathname.toLowerCase() === serverPath) return;
  serverPath = null;
  const path = canonicalPath(pathname);
  headTag('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }))
    .setAttribute('content', path ? ROBOTS_INDEX : ROBOTS_NOINDEX);
  if (!path) document.head.querySelector('link[rel="canonical"]')?.remove();
  else headTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }))
    .setAttribute('href', window.location.origin + path);
}
