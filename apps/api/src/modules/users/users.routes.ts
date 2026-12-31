import { upsertProfileSchema } from '@chat/shared';
import { Router } from 'express';
import { HttpError } from '../../utils/http-error';
import type { UsersService } from './users.service';

export function createUsersRouter(service: UsersService) {
  const router = Router();

  router.get('/me', async (_req, res) => {
    res.json(await service.getProfile(res.locals.userId));
  });

  router.put('/me', async (req, res) => {
    const input = upsertProfileSchema.safeParse(req.body);
    if (!input.success) {
      throw new HttpError(400, 'INVALID_INPUT', input.error.issues[0]?.message ?? 'Invalid input');
    }
    res.json(await service.saveProfile(res.locals.userId, input.data));
  });

  router.get('/users', async (_req, res) => {
    res.json(await service.listOthers(res.locals.userId));
  });

  return router;
}
