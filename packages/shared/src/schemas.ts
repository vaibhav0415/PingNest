import { z } from 'zod';
import { LIMITS } from './constants';

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(LIMITS.MESSAGE_MAX_LENGTH),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export const upsertProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Use 3-20 letters, numbers or underscores'),
  fullName: z.string().trim().min(1).max(60),
});

export type UpsertProfileInput = z.infer<typeof upsertProfileSchema>;
