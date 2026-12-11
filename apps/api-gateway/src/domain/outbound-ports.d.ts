export type TokenPayload = {
    sub: string;
    email: string;
    type: number;
    jti: string;
    exp: number;
    iat?: number;
};
export declare abstract class TokenVerificator {
    abstract verify(token: string): TokenPayload;
}
export declare abstract class RevokedTokenRepository {
    abstract revoke(jti: string, exp: number): void;
    abstract isRevoked(jti: string): boolean;
}
