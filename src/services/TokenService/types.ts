export type AccessTokenPayload = {
  userId: string;
  sessionId: string;
  organisationId: string;
  roles: string[];
  permissions: string[];
};

export type TokenServiceConfig = {
  jwtSecret: string;
};

export interface ITokenService {
  verifyAccessToken(token: string): AccessTokenPayload | null;
}
