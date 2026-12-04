import { InvalidLawyerOab } from './errors.js';

export enum UserType {
  COMMON = 0,
  LAWYER = 1,
}

export type CreateAccountInput = {
  type: UserType;
  name: string;
  email: string;
  password: string;
  cpf: string;
  oab: string | null;
};

export class Account {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly email: string,
    readonly passwordHash: string,
    readonly cpf: string,
    readonly oab: string | null,
    readonly type: UserType,
    readonly createdAt: Date,
  ) {
    if (type === UserType.LAWYER && !oab) throw new InvalidLawyerOab();
  }
}
