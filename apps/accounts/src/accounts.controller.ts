import { Controller, Get, Post, Body, BadRequestException } from '@nestjs/common';
import { CreateAccountDto, type CreateAccountReq } from './dtos/create-account.dto.js';
import { CreateAccountsService } from './create-accounts.service.js';
import { AccountResponseDto } from './dtos/account-response.dto.js';

@Controller()
export class AccountsController {
  constructor(private readonly createAccountService: CreateAccountsService) {}

  @Post('accounts')
  async create(@Body() createAccountReq: CreateAccountReq): Promise<AccountResponseDto> {
    const dto = CreateAccountDto.create(createAccountReq)
    if (!dto) throw new BadRequestException('Dados inválidos!')

    const { name, email, password, cpf, oab, type } = dto
    const account = await this.createAccountService.createAccount({ name, email, password, cpf, oab, type })
    return AccountResponseDto.create(account)
  }
}