import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Account, CreateAccountInput, UserType } from '../domain/account.js';
import { CpfAlreadyInUse, EmailAlreadyInUse, InvalidLawyerOab } from '../domain/errors.js';
import { AccountRepository, PasswordHasher } from '../domain/outbound-ports.js';

@Injectable()
export class CreateAccountService {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: CreateAccountInput): Promise<Account> {
    const { name, password, cpf, type } = input;
    const email = input.email.trim().toLowerCase();

    const sameEmailAccount = await this.accountRepository.findByEmail(email);
    if (sameEmailAccount) throw new EmailAlreadyInUse();

    /* TODO:
    implementar aqui chamada a serviço externo que valida
    se o email existe.
    */

    const sameCpfAccount = await this.accountRepository.findByCpf(cpf);
    if (sameCpfAccount) throw new CpfAlreadyInUse();

    /* TODO:
    implementar aqui chamada a serviço externo que valida
    se o cpf existe e pertence a pessoa cadastrada.
    */

    let oab: string | null = null;
    if (type === UserType.LAWYER) {
      if (typeof input.oab !== 'string' || input.oab.trim().length === 0) {
        throw new InvalidLawyerOab();
      }

      /* TODO:
      implementar aqui chamada a serviço externo que valida
      o numero da OAB no que diz respeito a existencia e ao
      pertencimento a pessoa que foi informada.
      */
      oab = input.oab;
    }

    const passwordHash = await this.passwordHasher.hash(password);

    const account = new Account(
      randomUUID(),
      name,
      email,
      passwordHash,
      cpf,
      oab,
      type,
      new Date(),
    );

    await this.accountRepository.create(account);
    return account;
  }
}
