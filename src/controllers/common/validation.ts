import type { Response } from 'express';
import type { ZodType, ZodError } from 'zod';
import { z } from 'zod';
import { createErrorResponse, ErrorCodes } from './types';

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false };

export const validateRequest = <T>(
  schema: ZodType<T>,
  data: unknown,
  res: Response
): ValidationResult<T> => {
  const result = schema.safeParse(data);
  const validationFailed = !result.success;

  if (validationFailed) {
    const zodError = result.error as ZodError;

    res.status(400).json(
      createErrorResponse(
        ErrorCodes.VALIDATION_ERROR,
        'Validation failed',
        { errors: z.flattenError(zodError).fieldErrors }
      )
    );

    return { success: false };
  }

  return { success: true, data: result.data };
};
