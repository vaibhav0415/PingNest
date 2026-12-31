import { describe, expect, it } from 'vitest';
import type { UsersRepository } from './users.repository';
import { createUsersService } from './users.service';

describe('users service', () => {
  it('reports a username claimed between the check and the write', async () => {
    const service = createUsersService({
      findByUsername: async () => undefined,
      upsert: async () => {
        throw new Error('query failed', { cause: { code: '23505' } });
      },
    } as unknown as UsersRepository);

    await expect(
      service.saveProfile('u1', { username: 'neo', fullName: 'Neo' }),
    ).rejects.toMatchObject({ status: 409 });
  });
});
