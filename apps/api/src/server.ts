import { createServer } from 'node:http';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createDb } from './db/client';
import { createSupabaseVerifier } from './middleware/auth';
import { createMessagesRepository } from './modules/messages/messages.repository';
import { createUsersRepository } from './modules/users/users.repository';
import { createRealtime } from './realtime/socket';

const env = loadEnv();
const db = createDb(env.DATABASE_URL);
const verifyToken = createSupabaseVerifier(env.SUPABASE_URL);

const server = createServer();
const realtime = createRealtime(server, { webOrigin: env.WEB_ORIGIN, verifyToken });

server.on(
  'request',
  createApp({
    webOrigin: env.WEB_ORIGIN,
    verifyToken,
    usersRepository: createUsersRepository(db),
    messagesRepository: createMessagesRepository(db),
    publishMessage: realtime.publishMessage,
  }),
);

server.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});
