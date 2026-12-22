import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import {
  ROLE_SYSTEM_CODES, SHOP_DEFAULT_SETTINGS, SHOP_STOREFRONT_ITEMS_PER_CATEGORY,
  shopAdminProductSchema, shopProductCardSchema, shopPublicProductSchema, shopSettingsSchema,
  type ShopCategoryWrite, type ShopListQuery, type ShopProductUpdate, type ShopProductWrite, type ShopSettings,
} from '@tinyhouse/contracts';
import { PostgresService } from '../../database/postgres.service.js';
import type { AppIdentity } from '../../common/auth/auth.types.js';

/** Same content-editor group as Blog: system roles manage everything, BTV edits products. */
export const SHOP_MANAGER_ROLES = [...ROLE_SYSTEM_CODES] as string[];
export const SHOP_EDITOR_ROLES = [...ROLE_SYSTEM_CODES, 'building_manager'] as string[];
const SETTINGS_ID = 'shop_settings';
const ACTIVE_STATUSES = ['hoạt động', 'active', 'approved', 'enabled'];

const fields = `p.id,p.name,p.slug,p.brand,p.price_vnd AS "priceVnd",p.compare_at_price_vnd AS "compareAtPriceVnd",
  p.stock_status AS "stockStatus",p.images,p.short_description AS "shortDescription",p.promo_text AS "promoText",
  p.description,p.sort_order AS "sortOrder",p.status,p.revision,p.category_id AS "categoryId",
  p.published_at AS "publishedAt",p.updated_at AS "updatedAt",
  json_build_object('id',c.id,'name',c.name,'slug',c.slug) AS category`;
const from = 'FROM shop_products p JOIN shop_categories c ON c.id=p.category_id';
const order = 'p.sort_order,p.published_at DESC NULLS LAST,p.id';

function map(row: Record<string, any>) {
  return {
    ...row,
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}
const escapeLike = (value: string) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

@Injectable()
export class ShopService {
  constructor(private readonly db: PostgresService) {}

  async categories(publicOnly = false) {
    const result = await this.db.query(`SELECT c.id,c.name,c.slug,c.sort_order AS "sortOrder",count(p.id)::int AS "productCount"
      FROM shop_categories c LEFT JOIN shop_products p ON p.category_id=c.id ${publicOnly ? "AND p.status='published'" : ''}
      GROUP BY c.id ${publicOnly ? 'HAVING count(p.id)>0' : ''} ORDER BY c.sort_order,c.name,c.id`);
    return result.rows;
  }

  /** Public landing: every category that has published products, each with its first products. */
  async storefront() {
    const result = await this.db.query(`WITH ranked AS (SELECT ${fields},
          row_number() OVER (PARTITION BY p.category_id ORDER BY ${order}) AS rank,
          count(*) OVER (PARTITION BY p.category_id)::int AS total
        ${from} WHERE p.status='published')
      SELECT c.id,c.name,c.slug,max(r.total)::int AS "productCount",json_agg(r ORDER BY r.rank) AS products
      FROM shop_categories c JOIN ranked r ON r."categoryId"=c.id
      WHERE r.rank <= $1 GROUP BY c.id ORDER BY c.sort_order,c.name,c.id`, [SHOP_STOREFRONT_ITEMS_PER_CATEGORY]);
    return result.rows.map((row: Record<string, any>) => ({
      id: row.id, name: row.name, slug: row.slug, productCount: row.productCount,
      products: row.products.map((product: Record<string, any>) => shopProductCardSchema.parse(map(product))),
    }));
  }

  async list(query: ShopListQuery, publicOnly = false) {
    const result = await this.db.query(`WITH matched AS (SELECT ${fields} ${from}
      WHERE ($1='' OR c.slug=$1) AND ($2='' OR p.status=$2) AND ($3='' OR p.name ILIKE $4 OR p.brand ILIKE $4)),
      page AS (SELECT * FROM matched p ORDER BY "sortOrder","publishedAt" DESC NULLS LAST,id LIMIT $5 OFFSET $6)
      SELECT (SELECT count(*)::int FROM matched) AS total,COALESCE((SELECT json_agg(page) FROM page),'[]'::json) AS items`,
    [query.category, publicOnly ? 'published' : query.status, query.search, escapeLike(query.search), query.pageSize, (query.page - 1) * query.pageSize]);
    const { total, items } = result.rows[0];
    return {
      items: items.map((row: Record<string, any>) => (publicOnly ? shopProductCardSchema : shopAdminProductSchema).parse(map(row))),
      pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
    };
  }

  async detail(key: string, publicOnly = false) {
    const result = await this.db.query(`SELECT ${fields} ${from} WHERE ${publicOnly ? "p.slug=$1 AND p.status='published'" : 'p.id=$1'}`, [key]);
    if (!result.rows[0]) throw new NotFoundException({ error: 'Sản phẩm không tồn tại hoặc chưa được đăng.' });
    return (publicOnly ? shopPublicProductSchema : shopAdminProductSchema).parse(map(result.rows[0]));
  }

  async settings(): Promise<ShopSettings> {
    const { rows: [row] } = await this.db.query<{ value: string }>('SELECT value FROM website_settings WHERE id=$1', [SETTINGS_ID]);
    if (!row) return SHOP_DEFAULT_SETTINGS;
    const parsed = shopSettingsSchema.safeParse({ ...SHOP_DEFAULT_SETTINGS, ...JSON.parse(row.value) });
    return parsed.success ? parsed.data : SHOP_DEFAULT_SETTINGS;
  }

  private async write<T>(actor: AppIdentity, roles: string[], action: (client: PoolClient, audit: (entity: string, id: string, verb: string) => Promise<void>) => Promise<T>) {
    try {
      return await this.db.transaction(async client => {
        await client.query('SELECT pg_advisory_xact_lock(74120,2)');
        const { rows: [user] } = await client.query('SELECT role_code,status,name,email FROM users WHERE id=$1', [actor.id]);
        if (!user || !roles.includes(user.role_code) || !ACTIVE_STATUSES.includes(String(user.status).trim().toLowerCase())) {
          throw new ForbiddenException({ error: 'Bạn không có quyền thực hiện thao tác này ở Gian hàng.' });
        }
        return action(client, async (entity, id, verb) => {
          await client.query(`INSERT INTO audit_logs(id,user_id,user_name,user_email,action,entity_type,entity_id,summary)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [`LOG-${randomUUID()}`, actor.id, user.name, user.email, verb, entity, id, `${verb}: Gian hàng.`]);
        });
      });
    } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException({ error: 'Đường dẫn đã được dùng. Vui lòng chọn đường dẫn khác.' });
      if ((error as { code?: string }).code === '23503') throw new ConflictException({ error: 'Danh mục không tồn tại hoặc còn sản phẩm. Hãy chuyển sản phẩm trước khi xóa.' });
      throw error;
    }
  }

  async saveCategory(input: ShopCategoryWrite, actor: AppIdentity, id?: string) {
    return this.write(actor, SHOP_MANAGER_ROLES, async (client, audit) => {
      const key = id || randomUUID();
      if (id) {
        const result = await client.query('UPDATE shop_categories SET name=$2,slug=$3,sort_order=$4 WHERE id=$1', [id, input.name, input.slug, input.sortOrder]);
        if (!result.rowCount) throw new NotFoundException({ error: 'Không tìm thấy danh mục.' });
      } else {
        await client.query('INSERT INTO shop_categories(id,name,slug,sort_order) VALUES ($1,$2,$3,$4)', [key, input.name, input.slug, input.sortOrder]);
      }
      await audit('shop_category', key, id ? 'UPDATE' : 'CREATE');
      const { rows: [count] } = await client.query('SELECT count(*)::int AS count FROM shop_products WHERE category_id=$1', [key]);
      return { id: key, ...input, productCount: Number(count.count) };
    });
  }

  async deleteCategory(id: string, actor: AppIdentity) {
    return this.write(actor, SHOP_MANAGER_ROLES, async (client, audit) => {
      const result = await client.query('DELETE FROM shop_categories WHERE id=$1', [id]);
      if (!result.rowCount) throw new NotFoundException({ error: 'Không tìm thấy danh mục.' });
      await audit('shop_category', id, 'DELETE');
      return { success: true };
    });
  }

  async saveProduct(input: ShopProductWrite | ShopProductUpdate, actor: AppIdentity, id?: string) {
    const key = await this.write(actor, SHOP_EDITOR_ROLES, async (client, audit) => {
      const key = id || randomUUID();
      const old = id ? (await client.query('SELECT revision FROM shop_products WHERE id=$1 FOR UPDATE', [id])).rows[0] : null;
      if (id && !old) throw new NotFoundException({ error: 'Không tìm thấy sản phẩm.' });
      if (old && (!('expectedRevision' in input) || old.revision !== input.expectedRevision)) {
        throw new ConflictException({ error: 'Sản phẩm đã thay đổi. Đóng và mở lại để tải dữ liệu mới.' });
      }
      const values = [key, input.categoryId, input.name, input.slug, input.brand, input.priceVnd, input.compareAtPriceVnd, input.stockStatus,
        JSON.stringify(input.images), input.shortDescription, input.promoText, input.description, input.sortOrder, input.status];
      if (old) {
        await client.query(`UPDATE shop_products SET category_id=$2,name=$3,slug=$4,brand=$5,price_vnd=$6,compare_at_price_vnd=$7,
          stock_status=$8,images=$9::jsonb,short_description=$10,promo_text=$11,description=$12,sort_order=$13,status=$14,
          published_at=COALESCE(published_at,CASE WHEN $14='published' THEN now() END),revision=revision+1,updated_at=now() WHERE id=$1`, values);
      } else {
        await client.query(`INSERT INTO shop_products(id,category_id,name,slug,brand,price_vnd,compare_at_price_vnd,stock_status,images,
          short_description,promo_text,description,sort_order,status,published_at)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,$14,CASE WHEN $14='published' THEN now() END)`, values);
      }
      await audit('shop_product', key, id ? 'UPDATE' : 'CREATE');
      return key;
    });
    return this.detail(key);
  }

  async deleteProduct(id: string, revision: number, actor: AppIdentity) {
    return this.write(actor, SHOP_MANAGER_ROLES, async (client, audit) => {
      const result = await client.query('DELETE FROM shop_products WHERE id=$1 AND revision=$2', [id, revision]);
      if (!result.rowCount) throw new ConflictException({ error: 'Sản phẩm đã thay đổi hoặc đã bị xóa. Vui lòng tải lại.' });
      await audit('shop_product', id, 'DELETE');
      return { success: true };
    });
  }

  async saveSettings(input: ShopSettings, actor: AppIdentity) {
    return this.write(actor, SHOP_MANAGER_ROLES, async (client, audit) => {
      await client.query(`INSERT INTO website_settings(id,value) VALUES ($1,$2)
        ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value`, [SETTINGS_ID, JSON.stringify(input)]);
      await audit('shop_settings', SETTINGS_ID, 'UPDATE');
      return input;
    });
  }
}
