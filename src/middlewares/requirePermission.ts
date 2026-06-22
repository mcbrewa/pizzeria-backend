import type { Request, Response, NextFunction } from 'express';
import { createErrorResponse, ErrorCodes } from '../controllers/common/types';

export const createRequirePermission = () => {
  return (permissionSlug: string) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      const userId = req.userId;
      const isNotAuthenticated = !userId;

      if (isNotAuthenticated) {
        res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Not authenticated'));
        return;
      }

      const hasPermission = req.permissions?.includes(permissionSlug) ?? false;
      const isPermissionDenied = !hasPermission;

      if (isPermissionDenied) {
        res.status(403).json(createErrorResponse(ErrorCodes.FORBIDDEN, 'Permission denied'));
        return;
      }

      next();
    };
  };
};
