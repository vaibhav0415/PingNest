import { API_PREFIX } from '@chat/shared';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { requireAuth, type VerifyToken } from './middleware/auth';
import { errorHandler, notFound } from './middleware/error-handler';
import { createUsersRouter } from './modules/users/users.routes';
import { createUsersService } from './modules/users/users.service';
import type { UsersRepository } from './modules/users/users.repository';

export interface AppDeps {
  webOrigin: string;
  verifyToken: VerifyToken;
  usersRepository: UsersRepository;
}

export function createApp({ webOrigin, verifyToken, usersRepository }: AppDeps) {
  const app = express();

  // The host terminates TLS in front of us; needed to rate limit by real client IP.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: webOrigin }));
  app.use(express.json({ limit: '16kb' }));
  app.use(rateLimit({ windowMs: 60_000, limit: 120 }));

  app.get(`${API_PREFIX}/health`, (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(
    API_PREFIX,
    requireAuth(verifyToken),
    createUsersRouter(createUsersService(usersRepository)),
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
