import { Injectable } from '@nestjs/common';
import { canonicalPath, detailPath, parseDetailPath, publicPagePaths, type DetailSection } from '@tinyhouse/contracts';
import { PostgresService } from '../../database/postgres.service.js';

type Listing = { from: string; key: string; match: string; visible: string; updated: string };

/** One preferred URL per listing; old codes and IDs keep opening but point here. */
const LISTINGS: Record<DetailSection, Listing> = {
  'toa-nha': {
    from: 'buildings p', key: "COALESCE(NULLIF(p.slug, ''), NULLIF(p.code, ''), p.id)", updated: 'p.updated_at',
    match: 'lower(p.id) = lower($1) OR lower(p.code) = lower($1) OR p.slug = lower($1)',
    visible: "p.deleted_at IS NULL AND p.status = 'active'",
  },
  phong: {
    from: 'rooms p JOIN buildings b ON b.id = p.building_id', key: "COALESCE(NULLIF(p.slug, ''), p.id)", updated: 'p.updated_at',
    match: "lower(p.id) = lower($1) OR lower(COALESCE(p.room_type_id, '')) = lower($1) OR p.slug = lower($1)",
    visible: "p.deleted_at IS NULL AND p.lifecycle_status = 'active' AND b.deleted_at IS NULL AND b.status = 'active'",
  },
  'tin-tuc': { from: 'blog_posts p', key: 'p.slug', match: 'p.slug = $1', visible: "p.status = 'published'", updated: 'p.updated_at' },
  'gian-hang': { from: 'shop_products p', key: 'p.slug', match: 'p.slug = $1', visible: "p.status = 'published'", updated: 'p.updated_at' },
};

const escapeXml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

@Injectable()
export class SeoService {
  constructor(private readonly db: PostgresService) {}

  /** Null means search engines should not list this page. */
  async canonical(pathname: string): Promise<string | null> {
    const detail = parseDetailPath(pathname);
    if (!detail) return canonicalPath(pathname);
    const listing = LISTINGS[detail.section];
    const { rows } = await this.db.query<{ key: string }>(
      `SELECT ${listing.key} AS key FROM ${listing.from} WHERE (${listing.match}) AND ${listing.visible} LIMIT 1`, [detail.key]);
    return rows[0] ? detailPath(detail.section, rows[0].key) : null;
  }

  async sitemap(origin: string): Promise<string> {
    const listings = await Promise.all(Object.entries(LISTINGS).map(async ([section, listing]) => {
      const { rows } = await this.db.query<{ key: string; updated: Date | string | null }>(
        `SELECT ${listing.key} AS key, ${listing.updated} AS updated FROM ${listing.from} WHERE ${listing.visible} ORDER BY 2 DESC NULLS LAST, 1`);
      return rows.map(row => ({ path: detailPath(section as DetailSection, row.key), updated: row.updated }));
    }));
    const pages = [...publicPagePaths.map(path => ({ path: path as string, updated: null })), ...listings.flat()];
    return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(({ path, updated }) => `  <url><loc>${escapeXml(origin + path)}</loc>${updated ? `<lastmod>${new Date(updated).toISOString()}</lastmod>` : ''}</url>`),
      '</urlset>', ''].join('\n');
  }
}

/** Public API paths stay crawlable because Google needs them to render the pages. */
export const robotsTxt = (origin: string) => `User-agent: *\nDisallow: /cms\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`;
