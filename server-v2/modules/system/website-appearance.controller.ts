import { Body, Controller, Get, Header, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  EMPTY_SITE_CSS, ROLE_SYSTEM_CODES, siteCssSchema, type SiteCss, responsiveTextSettingsSchema, reviewVideosSchema, websiteAppearanceSchema,
  type ResponsiveTextSettings, type ReviewVideo,
} from '@tinyhouse/contracts';
import { Public, Roles } from '../../common/auth/auth.decorators.js';
import { ApiZodBody, ApiZodOk } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { PostgresService } from '../../database/postgres.service.js';

const REVIEW_VIDEOS = 'home_review_videos';
const RESPONSIVE_TEXT = 'home_responsive_text';
const SITE_CSS = 'site_css';
const CONTENT_EDITORS = [...ROLE_SYSTEM_CODES, 'building_manager'];

@ApiTags('website-appearance')
@Controller('website-appearance')
export class WebsiteAppearanceController {
  constructor(private readonly db: PostgresService) {}

  private async readSettings() {
    const { rows } = await this.db.query<{ id: string; value: string }>(
      'SELECT id, value FROM website_settings WHERE id IN ($1, $2, $3)', [REVIEW_VIDEOS, RESPONSIVE_TEXT, SITE_CSS],
    );
    const settings = new Map(rows.map(row => [row.id, JSON.parse(row.value)]));
    return websiteAppearanceSchema.parse({
      homeReviewVideos: settings.get(REVIEW_VIDEOS) ?? null,
      responsiveText: settings.get(RESPONSIVE_TEXT) ?? {},
      siteCss: settings.get(SITE_CSS) ?? EMPTY_SITE_CSS,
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

  @Put('site-css')
  @Roles(...CONTENT_EDITORS)
  @ApiBearerAuth()
  @ApiZodBody(siteCssSchema)
  @ApiZodOk(siteCssSchema)
  saveSiteCss(@Body(new ZodValidationPipe(siteCssSchema)) css: SiteCss) {
    return this.saveSetting(SITE_CSS, css);
  }

  private async saveSetting<T>(id: string, value: T) {
    await this.db.query(`INSERT INTO website_settings (id, value) VALUES ($1, $2)
      ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value`, [id, JSON.stringify(value)]);
    return value;
  }
}
