import { loadEnv } from './config/env';
import { createDb } from './db/client';
import { createHttpServer } from './http-server';
import { createSupabaseVerifier } from './middleware/auth';
import { createMessagesRepository } from './modules/messages/messages.repository';
import { createUsersRepository } from './modules/users/users.repository';

const env = loadEnv();
const db = createDb(env.DATABASE_URL);

const { server } = createHttpServer({
  webOrigin: env.WEB_ORIGIN,
  verifyToken: createSupabaseVerifier(env.SUPABASE_URL),
  usersRepository: createUsersRepository(db),
  messagesRepository: createMessagesRepository(db),
});

server.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});
