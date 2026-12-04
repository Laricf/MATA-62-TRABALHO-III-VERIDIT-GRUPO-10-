import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../domain/outbound-ports.js';

/**
 * Placeholder hasher kept for the current phase. It stores the password as-is,
 * so it must never be used in production. Phase 2 replaces it with bcrypt.
 */
@Injectable()
export class PlaceholderPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    return password;
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return hash === password;
  }
}
