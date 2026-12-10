import { Body, Controller, Get, Header, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  ROLE_SYSTEM_CODES, responsiveTextSettingsSchema, reviewVideosSchema, websiteAppearanceSchema,
  type ResponsiveTextSettings, type ReviewVideo,
} from '@tinyhouse/contracts';
import { Public, Roles } from '../../common/auth/auth.decorators.js';
import { ApiZodBody, ApiZodOk } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { PostgresService } from '../../database/postgres.service.js';

const REVIEW_VIDEOS = 'home_review_videos';
const RESPONSIVE_TEXT = 'home_responsive_text';
const CONTENT_EDITORS = [...ROLE_SYSTEM_CODES, 'building_manager'];

@ApiTags('website-appearance')
@Controller('website-appearance')
export class WebsiteAppearanceController {
  constructor(private readonly db: PostgresService) {}

  private async readSettings() {
    const { rows } = await this.db.query<{ id: string; value: string }>(
      'SELECT id, value FROM website_settings WHERE id IN ($1, $2)', [REVIEW_VIDEOS, RESPONSIVE_TEXT],
    );
    const settings = new Map(rows.map(row => [row.id, JSON.parse(row.value)]));
    return websiteAppearanceSchema.parse({
      homeReviewVideos: settings.get(REVIEW_VIDEOS) ?? null,
      responsiveText: settings.get(RESPONSIVE_TEXT) ?? {},
    });
  }

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiZodOk(websiteAppearanceSchema)
  async read() {
    const settings = await this.readSettings();
    return { ...settings, homeReviewVideos: settings.homeReviewVideos?.filter(video => video.enabled) ?? null };
  }

  @Get('admin')
  @Roles(...CONTENT_EDITORS)
  @ApiBearerAuth()
  @ApiZodOk(websiteAppearanceSchema)
  readAdmin() {
    return this.readSettings();
  }

  @Put('review-videos')
  @Roles(...CONTENT_EDITORS)
  @ApiBearerAuth()
  @ApiZodBody(reviewVideosSchema)
  @ApiZodOk(reviewVideosSchema)
  saveVideos(@Body(new ZodValidationPipe(reviewVideosSchema)) videos: ReviewVideo[]) {
    return this.saveSetting(REVIEW_VIDEOS, videos);
  }

  @Put('responsive-text')
  @Roles(...CONTENT_EDITORS)
  @ApiBearerAuth()
  @ApiZodBody(responsiveTextSettingsSchema)
  @ApiZodOk(responsiveTextSettingsSchema)
  saveResponsiveText(@Body(new ZodValidationPipe(responsiveTextSettingsSchema)) styles: ResponsiveTextSettings) {
    return this.saveSetting(RESPONSIVE_TEXT, styles);
  }

  private async saveSetting<T>(id: string, value: T) {
    await this.db.query(`INSERT INTO website_settings (id, value) VALUES ($1, $2)
      ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value`, [id, JSON.stringify(value)]);
    return value;
  }
}
