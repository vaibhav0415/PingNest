import type { UpsertProfileInput } from '@chat/shared';
import { HttpError } from '../../utils/http-error';
import type { UsersRepository } from './users.repository';

const taken = () => new HttpError(409, 'USERNAME_TAKEN', 'Username is already taken');

// Postgres unique_violation; Drizzle puts the driver error in `cause`.
const isUniqueViolation = (error: unknown) => {
  const { code, cause } = error as { code?: string; cause?: { code?: string } };
  return (cause?.code ?? code) === '23505';
};

export const createUsersService = (repo: UsersRepository) => ({
  async getProfile(userId: string) {
    const profile = await repo.findById(userId);
    if (!profile) throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not set up yet');
    return profile;
  },
  async saveProfile(userId: string, input: UpsertProfileInput) {
    const owner = await repo.findByUsername(input.username);
    if (owner && owner.id !== userId) {
      throw taken();
    }
    try {
      return await repo.upsert(userId, input);
    } catch (error) {
      // Someone else claimed it between the check and the write.
      throw isUniqueViolation(error) ? taken() : error;
    }
  },
  listOthers: (userId: string) => repo.listExcept(userId),
});

export type UsersService = ReturnType<typeof createUsersService>;
