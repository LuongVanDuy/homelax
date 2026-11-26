import { Module } from '@nestjs/common';
import { SystemController } from './system.controller.js';
import { SystemService } from './system.service.js';
import { WebsiteTrackingController } from './website-tracking.controller.js';

@Module({
  controllers: [SystemController, WebsiteTrackingController],
  providers: [SystemService],
})
export class SystemModule {}
