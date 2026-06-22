import type { Request, Response, NextFunction } from 'express';
import type { ITokenService } from '../services/TokenService/types';
import { createErrorResponse, ErrorCodes } from '../controllers/common/types';

type RequireAuthConfig = {
  tokenService: ITokenService;
  pizzeriaOrgId: string;
};

export const createRequireAuth = (config: RequireAuthConfig) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    const hasNoAuthHeader = !authHeader;

    if (hasNoAuthHeader) {
      res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Authorization header missing'));
      return;
    }

    const hasNoBearerPrefix = !authHeader.startsWith('Bearer ');

    if (hasNoBearerPrefix) {
      res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Invalid authorization format'));
      return;
    }

    const token = authHeader.slice(7);
    const isTokenEmpty = token.length === 0;

    if (isTokenEmpty) {
      res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Access token missing'));
      return;
    }

    const payload = config.tokenService.verifyAccessToken(token);
    const isInvalidToken = !payload;

    if (isInvalidToken) {
      res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Invalid or expired token'));
      return;
    }

    const isWrongOrg = payload.organisationId !== config.pizzeriaOrgId;

    if (isWrongOrg) {
      res.status(403).json(createErrorResponse(ErrorCodes.FORBIDDEN, 'Not a pizzeria user'));
      return;
    }

    req.userId = payload.userId;
    req.sessionId = payload.sessionId;
    req.organisationId = payload.organisationId;
    req.roles = payload.roles ?? [];
    req.permissions = payload.permissions ?? [];

    next();
  };
};
