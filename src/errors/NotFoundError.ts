import { BaseError } from './BaseError';

export class NotFoundError extends BaseError {
  public statusCode = 404;
  public resource: string;
  public identifier: string;

  constructor(resource: string, identifier: string) {
    super(`${resource} with identifier "${identifier}" not found`);
    this.resource = resource;
    this.identifier = identifier;
  }
}
