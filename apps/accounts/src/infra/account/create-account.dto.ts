import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export const USER_TYPE_NAMES = ['COMMON', 'LAWYER'] as const;
export type UserTypeName = (typeof USER_TYPE_NAMES)[number];

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  cpf: string;

  @IsOptional()
  @IsString()
  oab?: string | null;

  @IsIn(USER_TYPE_NAMES)
  type: UserTypeName;
}
