import { Module } from '@nestjs/common';
import { HealthController } from './infra/controllers/health.controller.js';

@Module({
  controllers: [HealthController],
})
export class AppModule {}
