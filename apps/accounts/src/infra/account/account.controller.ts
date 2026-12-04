import { Body, Controller, Post } from '@nestjs/common';
import { CreateAccountService } from '../../application/create-account.service.js';
import { UserType } from '../../domain/account.js';
import { AccountResponseDto } from './account-response.dto.js';
import { CreateAccountDto } from './create-account.dto.js';

@Controller()
export class AccountController {
  constructor(private readonly createAccountService: CreateAccountService) {}

  @Post('accounts')
  async create(@Body() dto: CreateAccountDto): Promise<AccountResponseDto> {
    const account = await this.createAccountService.execute({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      cpf: dto.cpf,
      oab: dto.oab ?? null,
      type: dto.type === 'LAWYER' ? UserType.LAWYER : UserType.COMMON,
    });

    return AccountResponseDto.create(account);
  }
}
