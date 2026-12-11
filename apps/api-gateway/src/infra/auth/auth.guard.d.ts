import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { RevokedTokenRepository, TokenPayload, TokenVerificator } from '../../domain/outbound-ports.js';
export type AuthenticatedRequest = Request & {
    user: TokenPayload;
};
export declare class AuthGuard implements CanActivate {
    private readonly tokenVerificator;
    private readonly revokedTokenRepository;
    constructor(tokenVerificator: TokenVerificator, revokedTokenRepository: RevokedTokenRepository);
    canActivate(context: ExecutionContext): boolean;
}
