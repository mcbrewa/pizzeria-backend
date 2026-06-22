import { z } from 'zod';

export const mongoIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, { message: 'Invalid ID format' });

export const nameSchema = z
  .string()
  .min(1, { message: 'Name is required' })
  .max(50, { message: 'Name too long' })
  .transform((val) => val.trim());

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1, { message: 'Page must be at least 1' }).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, { message: 'Limit must be at least 1' })
    .max(100, { message: 'Limit must be at most 100' })
    .default(20),
});
