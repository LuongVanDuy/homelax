import { Module } from '@nestjs/common';
import { SystemController } from './system.controller.js';
import { SystemService } from './system.service.js';
import { WebsiteTrackingController } from './website-tracking.controller.js';
import { WebsiteAppearanceController } from './website-appearance.controller.js';

@Module({
  controllers: [SystemController, WebsiteTrackingController, WebsiteAppearanceController],
  providers: [SystemService],
})
export class SystemModule {}
