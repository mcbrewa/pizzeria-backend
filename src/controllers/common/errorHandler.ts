import type { Response } from 'express';
import { createErrorResponse, ErrorCodes } from './types';
import {
  NotFoundError,
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
  TooManyRequestsError,
} from '../../errors';

export const handleControllerError = (error: unknown, res: Response): void => {
  if (error instanceof ValidationError) {
    res.status(400).json(createErrorResponse(ErrorCodes.VALIDATION_ERROR, error.message));
    return;
  }

  if (error instanceof UnauthorizedError) {
    res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, error.message));
    return;
  }

  if (error instanceof ForbiddenError) {
    res.status(403).json(createErrorResponse(ErrorCodes.FORBIDDEN, error.message));
    return;
  }

  if (error instanceof NotFoundError) {
    res.status(404).json(createErrorResponse(ErrorCodes.NOT_FOUND, error.message));
    return;
  }

  if (error instanceof ConflictError) {
    res.status(409).json(createErrorResponse(ErrorCodes.CONFLICT, error.message));
    return;
  }

  if (error instanceof TooManyRequestsError) {
    res.status(429).json(createErrorResponse(ErrorCodes.TOO_MANY_REQUESTS, error.message));
    return;
  }

  console.error('Unhandled error:', error);

  res.status(500).json(createErrorResponse(ErrorCodes.INTERNAL_ERROR, 'Internal server error'));
};
