import { z } from 'zod';

export const websiteScriptSlots = ['header', 'footer', 'bodyTop', 'bodyBottom'] as const;
export type WebsiteScriptSlot = typeof websiteScriptSlots[number];
export const MAX_TRACKING_SNIPPET_LENGTH = 10000;

const slotText = z.string().trim().max(MAX_TRACKING_SNIPPET_LENGTH);
export const websiteScriptSlotsSchema = z.object({
  header: slotText, footer: slotText, bodyTop: slotText, bodyBottom: slotText,
}).strict();
export type WebsiteScriptSlots = z.infer<typeof websiteScriptSlotsSchema>;

type Conversion = { sendTo: string; value: number; currency: string };
type Snippet = { gtmId: string } | { conversion: Conversion };

const containerTag = /^<script\s+async\s+src\s*=\s*["']https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=(GTM-[A-Z0-9]{1,28})["']\s*>\s*<\/script\s*>/i;
const tagBootstrap = /^<script\s*>\s*window\.dataLayer\s*=\s*window\.dataLayer\s*\|\|\s*\[\s*\]\s*;?\s*function\s+gtag\s*\(\s*\)\s*\{\s*(?:window\.)?dataLayer\.push\(\s*arguments\s*\)\s*;?\s*\}\s*gtag\s*\(\s*["']js["']\s*,\s*new\s+Date\(\s*\)\s*\)\s*;?\s*<\/script\s*>/;
const conversionTag = /^<script\s*>\s*gtag\s*\(\s*["']event["']\s*,\s*["']conversion["']\s*,\s*\{\s*["']?send_to["']?\s*:\s*["'](AW-\d+\/[A-Za-z0-9_-]+)["']\s*,\s*["']?value["']?\s*:\s*(\d+(?:\.\d+)?)\s*,\s*["']?currency["']?\s*:\s*["']([A-Z]{3})["']\s*,?\s*\}\s*\)\s*;?\s*<\/script\s*>/;

// Treat pasted source as data. Rebuild known tags from their IDs and parameters.
export function parseWebsiteSnippets(source: string): Snippet[] | null {
  const snippets: Snippet[] = [];
  let rest = source.replace(/<!--[\s\S]*?-->/g, '').trim();
  while (rest) {
    const container = containerTag.exec(rest);
    if (container) {
      snippets.push({ gtmId: container[1].toUpperCase() });
      rest = rest.slice(container[0].length).trimStart();
      const bootstrap = tagBootstrap.exec(rest);
      if (bootstrap) rest = rest.slice(bootstrap[0].length).trimStart();
      continue;
    }
    const ads = conversionTag.exec(rest);
    if (!ads || ads[1].length > 150 || Number(ads[2]) > Number.MAX_SAFE_INTEGER) return null;
    snippets.push({ conversion: { sendTo: ads[1], value: Number(ads[2]), currency: ads[3] } });
    rest = rest.slice(ads[0].length).trimStart();
  }
  return snippets;
}

export function websiteSnippetEntries(slots: WebsiteScriptSlots | undefined) {
  return websiteScriptSlots.flatMap(slot => {
    const source = slots?.[slot];
    return source ? [{ slot, snippets: parseWebsiteSnippets(source) }] : [];
  });
}
