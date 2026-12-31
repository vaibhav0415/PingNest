import type { z } from 'zod';
import { HttpError } from './http-error';

export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new HttpError(400, 'INVALID_INPUT', result.error.issues[0]?.message ?? 'Invalid input');
}
