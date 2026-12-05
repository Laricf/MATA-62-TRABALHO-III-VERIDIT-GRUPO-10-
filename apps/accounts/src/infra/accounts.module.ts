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
import { JWT_CONFIG, loadJwtConfig } from './auth/jwt.config.js';
import { AccountsExceptionFilter } from './filters/accounts-exception.filter.js';
import { BcryptPasswordHasher } from './security/bcrypt-password-hasher.service.js';

const jwtConfig = loadJwtConfig();

@Module({
  imports: [
    JwtModule.register({
      secret: jwtConfig.secret,
      signOptions: { algorithm: 'HS256', expiresIn: jwtConfig.expiresInSeconds },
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
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: TokenGenerator, useClass: JwtTokenGeneratorService },
    { provide: JWT_CONFIG, useValue: jwtConfig },
  ],
})
export class AccountsModule {}
