import { createServer } from 'node:http';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createDb } from './db/client';
import { createSupabaseVerifier } from './middleware/auth';
import { createUsersRepository } from './modules/users/users.repository';

const env = loadEnv();
const db = createDb(env.DATABASE_URL);

const app = createApp({
  webOrigin: env.WEB_ORIGIN,
  verifyToken: createSupabaseVerifier(env.SUPABASE_URL),
  usersRepository: createUsersRepository(db),
});

createServer(app).listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});
