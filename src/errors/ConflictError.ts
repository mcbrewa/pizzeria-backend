import { BaseError } from './BaseError';

export class ConflictError extends BaseError {
  public statusCode = 409;

  constructor(message: string) {
    super(message);
  }
}
