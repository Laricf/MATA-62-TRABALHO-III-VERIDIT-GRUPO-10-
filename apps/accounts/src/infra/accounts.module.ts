import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { CreateAccountService } from '../application/create-account.service.js';
import { LoginService } from '../application/login.service.js';
import { AccountRepository, PasswordHasher, TokenGenerator } from '../domain/outbound-ports.js';
import { AccountController } from './account/account.controller.js';
import { JsonAccountRepository } from './account/json-account.repository.js';
import { AuthController } from './auth/auth.controller.js';
import { JwtTokenGeneratorService } from './auth/jwt-token-generator.service.js';
import { AccountsExceptionFilter } from './filters/accounts-exception.filter.js';
import { PlaceholderPasswordHasher } from './security/password-hasher.service.js';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET ausente ou fraco (mín. 32 caracteres)');
}

const configuredExpiration = Number(process.env.JWT_EXPIRATION ?? 1200);
const jwtExpiration =
  Number.isFinite(configuredExpiration) && configuredExpiration > 0 ? configuredExpiration : 1200;

@Module({
  imports: [
    JwtModule.register({
      secret: jwtSecret,
      signOptions: { expiresIn: jwtExpiration },
    }),
  ],
  controllers: [AccountController, AuthController],
  providers: [
    CreateAccountService,
    LoginService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, transform: true }),
    },
    { provide: APP_FILTER, useClass: AccountsExceptionFilter },
    { provide: AccountRepository, useClass: JsonAccountRepository },
    { provide: PasswordHasher, useClass: PlaceholderPasswordHasher },
    { provide: TokenGenerator, useClass: JwtTokenGeneratorService },
  ],
})
export class AccountsModule {}
