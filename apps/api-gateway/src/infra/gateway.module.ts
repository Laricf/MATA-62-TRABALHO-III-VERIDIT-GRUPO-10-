// apps/api-gateway/src/infra/gateway.module.ts
import { Module } from '@nestjs/common';
import { GatewayController } from './gateway.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { RecordsController } from './records/records.controller.js';
import { HttpModule } from '@nestjs/axios';
import { APP_FILTER } from '@nestjs/core';
import { GatewayExceptionFilter } from './gateway-exception.filter.js';
import { JwtModule } from '@nestjs/jwt';
import { AuthGuard } from './auth/auth.guard.js';
import { LogoutService } from '../application/logout.service.js';
import { RevokedTokenRepository, TokenVerificator } from '../domain/outbound-ports.js';
import { TokenVerificatorService } from './token-verificator.service.js';
import { InMemoryTokenRepository } from './in-memory-token-repository.js';
import { CreditsController } from './credits/credits.controller.js';

// ... (configurações de jwtSecret e timeout)
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_SECRET environment variable is required');
}
const httpTimeout = 5000;

@Module({
  imports: [
    HttpModule.register({ timeout: httpTimeout }),
    JwtModule.register({
      secret: jwtSecret,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [
    GatewayController, 
    AuthController, 
    RecordsController,
    CreditsController,
  ],
  providers: [
    { provide: APP_FILTER, useClass: GatewayExceptionFilter },
    { provide: TokenVerificator, useClass: TokenVerificatorService },
    { provide: RevokedTokenRepository, useClass: InMemoryTokenRepository },
    AuthGuard,
    LogoutService,
  ],
})
export class GatewayModule {}