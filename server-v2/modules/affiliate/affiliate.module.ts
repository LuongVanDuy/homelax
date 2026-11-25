import { Module } from '@nestjs/common';
import { AffiliateController } from './affiliate.controller.js';
import { AffiliateService } from './affiliate.service.js';
import { AffiliateOperationsController } from './affiliate-operations.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [AuditModule],
  controllers: [AffiliateController, AffiliateOperationsController],
  providers: [AffiliateService],
  exports: [AffiliateService],
})
export class AffiliateModule {}
