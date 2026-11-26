import { Body, Controller, Get, Header, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ROLE_SYSTEM_CODES, websiteTrackingSchema, type WebsiteTrackingSettings } from '@tinyhouse/contracts';
import { Public, Roles } from '../../common/auth/auth.decorators.js';
import { ApiZodBody, ApiZodOk } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { PostgresService } from '../../database/postgres.service.js';

const SETTING_ID = 'website_tracking';
const DEFAULT_TRACKING: WebsiteTrackingSettings = {
  gtmId: 'GTM-NNR4P2SG',
  conversions: [{ sendTo: 'AW-18444346384/BlqACNLElLwdEJDI-dpE', value: 1, currency: 'VND' }],
};

@ApiTags('website-tracking')
@Controller('website-tracking')
export class WebsiteTrackingController {
  constructor(private readonly db: PostgresService) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiZodOk(websiteTrackingSchema)
  async read() {
    const { rows: [setting] } = await this.db.query<{ value: string }>(
      'SELECT value FROM website_settings WHERE id = $1', [SETTING_ID],
    );
    return setting ? websiteTrackingSchema.parse(JSON.parse(setting.value)) : DEFAULT_TRACKING;
  }

  @Put()
  @Roles(...ROLE_SYSTEM_CODES)
  @ApiBearerAuth()
  @ApiZodBody(websiteTrackingSchema)
  @ApiZodOk(websiteTrackingSchema)
  async save(@Body(new ZodValidationPipe(websiteTrackingSchema)) settings: WebsiteTrackingSettings) {
    await this.db.query(`INSERT INTO website_settings (id, value) VALUES ($1, $2)
      ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value`, [SETTING_ID, JSON.stringify(settings)]);
    return settings;
  }
}
