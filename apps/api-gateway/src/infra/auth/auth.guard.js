var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RevokedTokenRepository, TokenVerificator, } from '../../domain/outbound-ports.js';
let AuthGuard = class AuthGuard {
    tokenVerificator;
    revokedTokenRepository;
    constructor(tokenVerificator, revokedTokenRepository) {
        this.tokenVerificator = tokenVerificator;
        this.revokedTokenRepository = revokedTokenRepository;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
        if (scheme?.toLowerCase() !== 'bearer' || !token) {
            throw new UnauthorizedException('Missing or invalid Authorization header');
        }
        let payload;
        try {
            payload = this.tokenVerificator.verify(token);
        }
        catch {
            throw new UnauthorizedException('Invalid or expired token');
        }
        if (!payload.sub ||
            !payload.jti ||
            typeof payload.exp !== 'number' ||
            typeof payload.type !== 'number') {
            throw new UnauthorizedException('Invalid token payload');
        }
        if (this.revokedTokenRepository.isRevoked(payload.jti)) {
            throw new UnauthorizedException('Token is revoked');
        }
        request.user = payload;
        return true;
    }
};
AuthGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [TokenVerificator,
        RevokedTokenRepository])
], AuthGuard);
export { AuthGuard };
//# sourceMappingURL=auth.guard.js.map