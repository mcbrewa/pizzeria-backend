import { BaseError } from './BaseError';

export class ForbiddenError extends BaseError {
  public statusCode = 403;

  constructor(message: string = 'Forbidden - you do not have permission to access this resource') {
    super(message);
  }
}
