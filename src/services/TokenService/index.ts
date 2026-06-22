import jwt from 'jsonwebtoken';
import type { ITokenService, AccessTokenPayload, TokenServiceConfig } from './types';

export class TokenService implements ITokenService {
  constructor(private config: TokenServiceConfig) {}

  verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
      const payload = jwt.verify(token, this.config.jwtSecret) as AccessTokenPayload;
      return payload;
    } catch {
      return null;
    }
  }
}
