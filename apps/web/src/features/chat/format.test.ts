import { describe, expect, it } from 'vitest';
import { formatDay } from './format';

describe('formatDay', () => {
  const now = new Date(2027, 0, 1, 12);

  it('names today and yesterday, even across a year', () => {
    expect(formatDay(new Date(2027, 0, 1, 1).toISOString(), now)).toBe('Today');
    expect(formatDay(new Date(2026, 11, 31, 23).toISOString(), now)).toBe('Yesterday');
  });

  it('shows the date for anything older', () => {
    expect(formatDay(new Date(2026, 11, 20).toISOString(), now)).toContain('2026');
  });
});
