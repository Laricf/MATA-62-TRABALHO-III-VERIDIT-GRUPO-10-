import { CreateAccountsService } from "./create-accounts.service.js"
import { Account } from "./models/account.model.js"
import { FakeAccountsRepository } from "../test/mock/fake-accounts.repository.js"
import { ConcretePasswordHasher } from "./password-hasher.js"
import { ConflictException, BadRequestException } from '@nestjs/common'

describe('Test CreateAccountsService', () => {
  let createAccountsService: CreateAccountsService
  const existingEmail = 'test@email.com'
  const existingCpf = '888.888.888-00'

  beforeEach(() => {
    const accRepo = new FakeAccountsRepository()
    const hasher = new ConcretePasswordHasher()

    accRepo.create({
      id: 'fake-account-00',
      name: 'João Silva',
      email: existingEmail,
      passwordHash: '000000',
      cpf: existingCpf,
      oab: null,
      type: 0,
      createdAt: new Date()
    })

    createAccountsService = new CreateAccountsService(
      accRepo,
      hasher
    )
  })

  it('should be able to create a new COMMON Account', async () => {
    const acc = await createAccountsService.createAccount({
      name: 'João Silva',
      email: 'joao@email.com',
      password: '000000',
      cpf: '000.000.000-00',
      oab: null,
      type: 0
    })

    expect(acc).toBeInstanceOf(Account)
  })

  it('should be able to create a new LAWYER Account', async () => {
    const acc = await createAccountsService.createAccount({
      name: 'João Silva',
      email: 'joao@email.com',
      password: '000000',
      cpf: '000.000.000-00',
      oab: 'OAB/BA 000000',
      type: 1
    })

    expect(acc).toBeInstanceOf(Account)
  })

  it('should not be able to create a new Account with existing email', () => {
    expect(createAccountsService.createAccount({
      name: 'João Silva',
      email: existingEmail,
      password: '000000',
      cpf: '000.000.000-00',
      oab: null,
      type: 0
    })).rejects.toThrow(ConflictException)
  })

  it('should not be able to create a new Account with existing CPF', async () => {
    expect(createAccountsService.createAccount({
      name: 'João Silva',
      email: 'joao@email.com',
      password: '000000',
      cpf: existingCpf,
      oab: null,
      type: 0
    })).rejects.toThrow(ConflictException)
  })

  it('should not be able to create a new LAWYER Account with no oab', () => {
    expect(createAccountsService.createAccount({
      name: 'João Silva',
      email: 'joao@email.com',
      password: '000000',
      cpf: '000.000.000-00',
      oab: null,
      type: 1
    })).rejects.toThrow(BadRequestException)
  })
})
