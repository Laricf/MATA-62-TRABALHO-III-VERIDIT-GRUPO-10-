import { UserType } from "../enums/user-type.enum.js"

export type CreateAccountInput = {
  type: UserType
  name: string
  email: string
  password: string
  cpf: string
  oab: string | null
}

export class Account {
    constructor(
        readonly id: string,
        readonly name: string,
        readonly email: string,
        readonly passwordHash: string,
        readonly cpf: string,
        readonly oab: string | null,
        readonly type: UserType,
        readonly createdAt: Date
    ) {
        if (type == UserType.LAWYER && !oab) throw new Error("Should give a valid OAB number when creating a LAWYER type Account!")

        this.id = id
        this.name = name
        this.email = email
        this.passwordHash = passwordHash
        this.cpf = cpf
        this.oab = oab
        this.type = type
        this.createdAt = createdAt
    }
}
