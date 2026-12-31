import { LIMITS, sendMessageSchema } from '@chat/shared';
import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../utils/parse';
import type { MessagesService } from './messages.service';

const paramsSchema = z.object({ userId: z.uuid('Invalid user ID').toLowerCase() });
const querySchema = z.object({
  cursor: z.uuid('Invalid cursor').optional(),
  limit: z.coerce.number().int().min(1).max(LIMITS.PAGE_SIZE).optional(),
});

export function createMessagesRouter(service: MessagesService) {
  const router = Router();
  const path = '/users/:userId/messages';

  router.get(path, async (req, res) => {
    const { userId } = parse(paramsSchema, req.params);
    res.json(await service.history(res.locals.userId, userId, parse(querySchema, req.query)));
  });

  router.post(path, async (req, res) => {
    const { userId } = parse(paramsSchema, req.params);
    const { body } = parse(sendMessageSchema, req.body);
    res.status(201).json(await service.send(res.locals.userId, userId, body));
  });

  return router;
}
