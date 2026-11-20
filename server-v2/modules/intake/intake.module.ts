import { Module } from '@nestjs/common';
import { EmailModule } from '../../common/email/email.module.js';
import { IntakeService } from './intake.service.js';
import { IntakeAdminController, PublicIntakeController } from './intake.controller.js';

@Module({ imports: [EmailModule], controllers: [PublicIntakeController, IntakeAdminController], providers: [IntakeService] })
export class IntakeModule {}
