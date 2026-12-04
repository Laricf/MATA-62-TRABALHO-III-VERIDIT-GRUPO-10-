import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  GeneratedToken,
  TokenGenerationData,
  TokenGenerator,
} from '../../domain/outbound-ports.js';

const DEFAULT_EXPIRATION_SECONDS = 1200;

function resolveExpirationSeconds(): number {
  const configured = Number(process.env.JWT_EXPIRATION ?? DEFAULT_EXPIRATION_SECONDS);

  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_EXPIRATION_SECONDS;
}

@Injectable()
export class JwtTokenGeneratorService implements TokenGenerator {
  readonly expiresInSeconds = resolveExpirationSeconds();

  constructor(private readonly jwt: JwtService) {}

  generate(data: TokenGenerationData): GeneratedToken {
    const accessToken = this.jwt.sign(
      { email: data.email, type: data.type },
      {
        algorithm: 'HS256',
        subject: data.userId,
        jwtid: randomUUID(),
        expiresIn: this.expiresInSeconds,
      },
    );

    return { accessToken, expiresIn: this.expiresInSeconds };
  }
}
