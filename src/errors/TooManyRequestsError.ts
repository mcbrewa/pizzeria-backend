import { BaseError } from './BaseError';

export class TooManyRequestsError extends BaseError {
  public statusCode = 429;

  constructor(message: string = 'Too many requests, please try again later') {
    super(message);
  }
}
