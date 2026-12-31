import { z } from 'zod';
import { LIMITS } from './constants';

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(LIMITS.MESSAGE_MAX_LENGTH),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
