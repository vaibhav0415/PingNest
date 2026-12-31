import type { Profile, UpsertProfileInput } from '@chat/shared';
import { asc, eq, ne } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { profiles } from '../../db/schema';

export interface UsersRepository {
  findById(id: string): Promise<Profile | undefined>;
  findByUsername(username: string): Promise<Profile | undefined>;
  listExcept(id: string): Promise<Profile[]>;
  upsert(id: string, input: UpsertProfileInput): Promise<Profile>;
}

const columns = {
  id: profiles.id,
  username: profiles.username,
  fullName: profiles.fullName,
  avatarUrl: profiles.avatarUrl,
};

export const createUsersRepository = (db: Db): UsersRepository => ({
  async findById(id) {
    const [row] = await db.select(columns).from(profiles).where(eq(profiles.id, id));
    return row;
  },
  async findByUsername(username) {
    const [row] = await db.select(columns).from(profiles).where(eq(profiles.username, username));
    return row;
  },
  listExcept(id) {
    return db
      .select(columns)
      .from(profiles)
      .where(ne(profiles.id, id))
      .orderBy(asc(profiles.username));
  },
  async upsert(id, input) {
    const [row] = await db
      .insert(profiles)
      .values({ id, ...input })
      .onConflictDoUpdate({ target: profiles.id, set: input })
      .returning(columns);
    if (!row) throw new Error('Profile upsert returned no row');
    return row;
  },
});
