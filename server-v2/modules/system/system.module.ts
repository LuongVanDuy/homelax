import { Module } from '@nestjs/common';
import { SystemController } from './system.controller.js';
import { SeoService } from './seo.service.js';
import { SystemService } from './system.service.js';
import { WebsiteTrackingController } from './website-tracking.controller.js';
import { WebsiteAppearanceController } from './website-appearance.controller.js';

@Module({
  controllers: [SystemController, WebsiteTrackingController, WebsiteAppearanceController],
  providers: [SystemService, SeoService],
})
export class SystemModule {}
