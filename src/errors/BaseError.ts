export abstract class BaseError extends Error {
  public abstract statusCode: number;
  public isOperational: boolean;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
