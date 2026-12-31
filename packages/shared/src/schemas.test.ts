import { describe, expect, it } from 'vitest';
import { LIMITS } from './constants';
import { sendMessageSchema } from './schemas';

describe('sendMessageSchema', () => {
  it('trims the message body', () => {
    expect(sendMessageSchema.parse({ body: '  hi  ' })).toEqual({ body: 'hi' });
  });

  it('rejects empty and oversized messages', () => {
    expect(sendMessageSchema.safeParse({ body: '   ' }).success).toBe(false);
    const tooLong = 'a'.repeat(LIMITS.MESSAGE_MAX_LENGTH + 1);
    expect(sendMessageSchema.safeParse({ body: tooLong }).success).toBe(false);
  });
});
