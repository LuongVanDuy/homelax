import { Body, Controller, ForbiddenException, Get, NotFoundException, Param, Patch, Put, Query } from '@nestjs/common';
import {
  AFFILIATE_ONLY_ROLE_CODES, AFFILIATE_ROLE_CODES, B2C_MANAGEMENT_ROLE_CODES, ROLE_SYSTEM_CODES,
  ROOM_QUOTE_GROUPS, b2cManagersSchema, b2cTeamPageSchema, b2cTeamQuerySchema, b2cTeamWriteSchema, homeBannerSchema, roomFeesSchema, roomQuotePageSchema,
  AFFILIATE_SIX_MONTH_SETTING, affiliateRentRate, affiliateSixMonthRatesSchema, commissionFromReceivedRent,
  parseAffiliateSixMonthRates, roomTypeQuotesQuerySchema, roomTypeQuotesSchema, type AffiliateSixMonthRates,
} from '@tinyhouse/contracts';
import { z } from 'zod';
import { Public, Roles } from '../../common/auth/auth.decorators.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import type { AppIdentity } from '../../common/auth/auth.types.js';
import { escapedLike, pageOffset, pageResult } from '../../common/list/list-utils.js';
import { ApiZodBody, ApiZodOk } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { PostgresService } from '../../database/postgres.service.js';
import { AuditService } from '../audit/audit.service.js';

const MANAGEMENT = [...ROLE_SYSTEM_CODES, ...B2C_MANAGEMENT_ROLE_CODES];
const EDITORS = [...ROLE_SYSTEM_CODES, 'building_manager'];
const GROUPS = Object.entries(ROOM_QUOTE_GROUPS);

function visibleRoomRates(roleCode: string, sixMonthRates: AffiliateSixMonthRates) {
  const canSeeAll = MANAGEMENT.some(role => role === roleCode);
  return GROUPS.filter(([code]) => canSeeAll || code === roleCode).flatMap(([code, group]) =>
    group.rates.map(({ months }) => ({ group: group.label, months, percent: affiliateRentRate(code, months, sixMonthRates) })));
}

function quoteAtPrice(rates: ReturnType<typeof visibleRoomRates>, price: number) {
  return rates.map(rate => ({ ...rate, amountVnd: rate.percent === null || !(price > 0)
    ? null : commissionFromReceivedRent(price, rate.percent) }));
}

@Controller()
export class AffiliateOperationsController {
  constructor(private readonly db: PostgresService, private readonly audit: AuditService) {}

  private async readSixMonthRates() {
    const { rows: [row] } = await this.db.query<{ value: string }>('SELECT value FROM website_settings WHERE id=$1', [AFFILIATE_SIX_MONTH_SETTING]);
    return parseAffiliateSixMonthRates(row?.value);
  }

  @Get('affiliate/six-month-rates')
  @Roles(...ROLE_SYSTEM_CODES)
  @ApiZodOk(affiliateSixMonthRatesSchema)
  sixMonthRates() {
    return this.readSixMonthRates();
  }

  @Put('affiliate/six-month-rates')
  @Roles(...ROLE_SYSTEM_CODES)
  @ApiZodBody(affiliateSixMonthRatesSchema)
  @ApiZodOk(affiliateSixMonthRatesSchema)
  async setSixMonthRates(@CurrentUser() actor: AppIdentity,
    @Body(new ZodValidationPipe(affiliateSixMonthRatesSchema)) data: AffiliateSixMonthRates) {
    await this.db.query('INSERT INTO website_settings (id, value) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value',
      [AFFILIATE_SIX_MONTH_SETTING, JSON.stringify(data)]);
    await this.audit.create({ user: actor, action: 'UPDATE', entityType: 'commission_policy', entityId: AFFILIATE_SIX_MONTH_SETTING,
      summary: 'Cập nhật tỷ lệ hoa hồng hợp đồng 6 tháng', metadata: data }).catch(() => undefined);
    return data;
  }

  @Get('home-banner')
  @ApiZodOk(homeBannerSchema)
  @Public()
  async banner() {
    const { rows } = await this.db.query<{ value: string }>("SELECT value FROM website_settings WHERE id = 'home_banner'");
    return { image: rows[0]?.value ?? null };
  }

  @Put('home-banner')
  @ApiZodBody(homeBannerSchema)
  @ApiZodOk(homeBannerSchema)
  @Roles(...EDITORS)
  async setBanner(@Body(new ZodValidationPipe(homeBannerSchema)) { image }: z.infer<typeof homeBannerSchema>) {
    if (image) {
      await this.db.query("INSERT INTO website_settings (id, value) VALUES ('home_banner', $1) ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value", [image]);
    } else {
      await this.db.query("DELETE FROM website_settings WHERE id = 'home_banner'");
    }
    return { image };
  }

  @Get('affiliate/room-quotes')
  @ApiZodOk(roomQuotePageSchema)
  @Roles(...MANAGEMENT, ...AFFILIATE_ROLE_CODES)
  async roomQuotes(@CurrentUser() actor: AppIdentity,
    @Query(new ZodValidationPipe(b2cTeamQuerySchema)) query: z.infer<typeof b2cTeamQuerySchema>) {
    const scope = `FROM room_units unit JOIN rooms room ON room.id=unit.room_type_id
      JOIN buildings building ON building.id=unit.building_id
      WHERE unit.status <> 'archived' AND room.deleted_at IS NULL AND room.lifecycle_status = 'active'
        AND building.deleted_at IS NULL AND building.status = 'active'
        AND ($1 = '' OR unit.code ILIKE $2 OR building.code ILIKE $2)`;
    const params = [query.search, escapedLike(query.search)];
    const [data, count, sixMonthRates] = await Promise.all([this.db.query(`SELECT unit.id, unit.code, building.code AS building, room.price,
      unit.electric_rate_vnd, unit.water_rate_vnd, unit.service_fee_vnd ${scope}
      ORDER BY building.code, unit.code, unit.id LIMIT $3 OFFSET $4`, [...params, query.pageSize, pageOffset(query.page, query.pageSize)]),
      this.db.query<{ n: number }>(`SELECT COUNT(*)::int AS n ${scope}`, params), this.readSixMonthRates()]);
    const canSeeAll = MANAGEMENT.some(role => role === actor.roleCode);
    const rates = visibleRoomRates(actor.roleCode, sixMonthRates);
    const showFees = EDITORS.includes(actor.roleCode) || canSeeAll
      || ['sale_outsource', 'independent_affiliate', 'resident_affiliate'].includes(actor.roleCode);
    return pageResult(data.rows.map(row => ({
      id: row.id, buildingCode: row.building, roomCode: row.code,
      quotes: quoteAtPrice(rates, Number(row.price)),
      fees: showFees ? { electricRateVnd: row.electric_rate_vnd, waterRateVnd: row.water_rate_vnd, serviceFeeVnd: row.service_fee_vnd } : null,
    })), query.page, query.pageSize, count.rows[0]?.n ?? 0);
  }

  @Get('affiliate/room-type-quotes')
  @ApiZodOk(roomTypeQuotesSchema)
  @Roles(...AFFILIATE_ROLE_CODES)
  async roomTypeQuotes(@CurrentUser() actor: AppIdentity,
    @Query(new ZodValidationPipe(roomTypeQuotesQuerySchema)) query: z.output<typeof roomTypeQuotesQuerySchema>) {
    const [rooms, sixMonthRates] = await Promise.all([
      this.db.query<{ id: string; price: string | number | null }>(`
        SELECT room.id, room.price FROM rooms room JOIN buildings building ON building.id = room.building_id
        WHERE room.id = ANY($1::text[]) AND room.deleted_at IS NULL AND room.lifecycle_status = 'active'
          AND building.deleted_at IS NULL AND building.status = 'active'`, [query.roomTypeIds]),
      this.readSixMonthRates(),
    ]);
    const rates = visibleRoomRates(actor.roleCode, sixMonthRates);
    return rooms.rows.map(room => ({ id: room.id, priceVnd: Number(room.price), quotes: quoteAtPrice(rates, Number(room.price)) }));
  }

  @Put('affiliate/room-quotes/:id/fees')
  @ApiZodBody(roomFeesSchema)
  @ApiZodOk(roomFeesSchema)
  @Roles(...EDITORS)
  async roomFees(@Param('id') id: string, @Body(new ZodValidationPipe(roomFeesSchema)) fees: z.infer<typeof roomFeesSchema>) {
    const updated = await this.db.query(`UPDATE room_units SET electric_rate_vnd=$2, water_rate_vnd=$3, service_fee_vnd=$4
      WHERE id=$1 AND status <> 'archived' RETURNING id`, [id, fees.electricRateVnd, fees.waterRateVnd, fees.serviceFeeVnd]);
    if (!updated.rowCount) throw new NotFoundException({ error: 'Không tìm thấy phòng.' });
    return fees;
  }

  @Get('b2c/team')
  @ApiZodOk(b2cTeamPageSchema)
  @Roles(...MANAGEMENT)
  async team(@CurrentUser() actor: AppIdentity,
    @Query(new ZodValidationPipe(b2cTeamQuerySchema)) query: z.infer<typeof b2cTeamQuerySchema>) {
    const roles = actor.roleCode === 'b2c_admin' ? AFFILIATE_ONLY_ROLE_CODES : ['b2c_admin', ...AFFILIATE_ONLY_ROLE_CODES];
    const scope = `FROM users u WHERE u.role_code=ANY($1::text[]) AND u.id<>$2
      AND ($3::boolean OR u.b2c_manager_id=$2) AND ($4='' OR u.name ILIKE $5)`;
    const params = [roles, actor.id, actor.roleCode !== 'b2c_admin', query.search, escapedLike(query.search)];
    const data = await this.db.query(`SELECT u.id, u.name, COALESCE(u.role_name,u.role_code) AS role, u.role_code AS "roleCode",
      u.status, u.b2c_manager_id AS "managerId" ${scope} ORDER BY u.name, u.id LIMIT $6 OFFSET $7`,
    [...params, query.pageSize, pageOffset(query.page, query.pageSize)]);
    const count = await this.db.query<{ n: number }>(`SELECT COUNT(*)::int AS n ${scope}`, params);
    return pageResult(data.rows, query.page, query.pageSize, count.rows[0]?.n ?? 0);
  }

  @Get('b2c/managers')
  @ApiZodOk(b2cManagersSchema)
  @Roles(...ROLE_SYSTEM_CODES, 'b2c_lead')
  async managers() {
    const { rows } = await this.db.query(`SELECT manager.id, manager.name, (
        SELECT COUNT(*)::int FROM collaborators c JOIN users u ON u.id=c.user_id
        WHERE u.b2c_manager_id=manager.id AND c.archived_at IS NULL) AS "collaboratorCount"
      FROM users manager WHERE manager.role_code='b2c_admin' AND lower(trim(manager.status)) IN ('hoạt động','active','approved','enabled')
      ORDER BY manager.name, manager.id`);
    return rows;
  }

  @Patch('b2c/team/:id')
  @ApiZodBody(b2cTeamWriteSchema)
  @ApiZodOk(z.object({ success: z.literal(true) }))
  @Roles(...MANAGEMENT)
  async updateMember(@CurrentUser() actor: AppIdentity, @Param('id') id: string,
    @Body(new ZodValidationPipe(b2cTeamWriteSchema)) data: z.infer<typeof b2cTeamWriteSchema>) {
    const isScoped = actor.roleCode === 'b2c_admin';
    if (isScoped && data.managerId !== undefined) throw new ForbiddenException({ error: 'Không có quyền đổi người phụ trách.' });
    return this.db.transaction(async client => {
      if (data.managerId && !(await client.query("SELECT 1 FROM users WHERE id=$1 AND role_code='b2c_admin' AND lower(trim(status)) IN ('hoạt động','active','approved','enabled') FOR SHARE", [data.managerId])).rowCount) {
        throw new NotFoundException({ error: 'Admin B2C phụ trách không hoạt động hoặc không tồn tại.' });
      }
      const roles = isScoped || data.managerId !== undefined ? AFFILIATE_ONLY_ROLE_CODES : ['b2c_admin', ...AFFILIATE_ONLY_ROLE_CODES];
      const result = await client.query(`UPDATE users SET status=COALESCE($4,status),
        b2c_manager_id=CASE WHEN $5::boolean THEN $6 ELSE b2c_manager_id END, updated_at=NOW()
        WHERE id=$1 AND id<>$2 AND role_code=ANY($3::text[]) AND (NOT $7::boolean OR b2c_manager_id=$2)
        RETURNING id`, [id, actor.id, roles, data.status ?? null, data.managerId !== undefined, data.managerId ?? null, isScoped]);
      if (!result.rowCount) throw new NotFoundException({ error: 'Không tìm thấy tài khoản trong phạm vi quản lý.' });
      if (data.status !== undefined) await client.query('UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=$1 AND revoked_at IS NULL', [id]);
      return { success: true };
    });
  }
}
