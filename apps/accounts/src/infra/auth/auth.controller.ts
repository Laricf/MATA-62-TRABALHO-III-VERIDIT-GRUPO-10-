import { Body, Controller, Post } from '@nestjs/common';
import { LoginService } from '../../application/login.service.js';
import { AccountResponseDto } from '../account/account-response.dto.js';
import { AuthResponseDto } from './auth-response.dto.js';
import { LoginDto } from './login.dto.js';

@Controller()
export class AuthController {
  constructor(private readonly loginService: LoginService) {}

  @Post('auth/login')
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    const result = await this.loginService.execute({
      email: dto.email,
      password: dto.password,
    });

    return AuthResponseDto.create(
      result.accessToken,
      result.tokenType,
      result.expiresIn,
      AccountResponseDto.create(result.account),
    );
  }
}
