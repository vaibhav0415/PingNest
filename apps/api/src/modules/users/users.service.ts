import type { UpsertProfileInput } from '@chat/shared';
import { HttpError } from '../../utils/http-error';
import type { UsersRepository } from './users.repository';

export const createUsersService = (repo: UsersRepository) => ({
  async getProfile(userId: string) {
    const profile = await repo.findById(userId);
    if (!profile) throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not set up yet');
    return profile;
  },
  async saveProfile(userId: string, input: UpsertProfileInput) {
    const owner = await repo.findByUsername(input.username);
    if (owner && owner.id !== userId) {
      throw new HttpError(409, 'USERNAME_TAKEN', 'Username is already taken');
    }
    return repo.upsert(userId, input);
  },
  listOthers: (userId: string) => repo.listExcept(userId),
});

export type UsersService = ReturnType<typeof createUsersService>;
