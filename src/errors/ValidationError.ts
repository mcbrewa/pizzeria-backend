import { BaseError } from './BaseError';

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export class ValidationError extends BaseError {
  public statusCode = 400;
  public errors: ValidationErrorDetail[];

  constructor(message: string, errors: ValidationErrorDetail[] = []) {
    super(message);
    this.errors = errors;
  }
}
