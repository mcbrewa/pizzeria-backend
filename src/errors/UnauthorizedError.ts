import { BaseError } from './BaseError';

export class UnauthorizedError extends BaseError {
  public statusCode = 401;

  constructor(message: string = 'Unauthorized') {
    super(message);
  }
}
