import type { Profile } from '@chat/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import type { MessagesRepository } from './modules/messages/messages.repository';
import type { UsersRepository } from './modules/users/users.repository';

function createFakeRepository(seed: Profile[] = []): UsersRepository {
  const rows = new Map(seed.map((p) => [p.id, p]));
  return {
    findById: async (id) => rows.get(id),
    findByUsername: async (username) => [...rows.values()].find((p) => p.username === username),
    listExcept: async (id) => [...rows.values()].filter((p) => p.id !== id),
    upsert: async (id, input) => {
      const profile = { id, avatarUrl: null, ...input };
      rows.set(id, profile);
      return profile;
    },
  };
}

const asha: Profile = { id: 'u1', username: 'asha', fullName: 'Asha', avatarUrl: null };

// In tests the token is simply the user ID.
const buildApp = () =>
  createApp({
    webOrigin: 'http://localhost:5173',
    verifyToken: async (token) => {
      if (token === 'bad') throw new Error('invalid');
      return token;
    },
    usersRepository: createFakeRepository([asha]),
    messagesRepository: {} as MessagesRepository,
    publishMessage: () => {},
  });

const as = (userId: string) => ({ Authorization: `Bearer ${userId}` });

describe('app', () => {
  it('reports health without a token', async () => {
    const res = await request(buildApp()).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('rejects missing and invalid tokens', async () => {
    const app = buildApp();
    expect((await request(app).get('/api/v1/me')).status).toBe(401);
    expect((await request(app).get('/api/v1/me').set(as('bad'))).status).toBe(401);
  });

  it('saves a profile with a normalised username', async () => {
    const res = await request(buildApp())
      .put('/api/v1/me')
      .set(as('u2'))
      .send({ username: 'Ravi_01', fullName: 'Ravi' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 'u2', username: 'ravi_01' });
  });

  it('rejects a taken or invalid username', async () => {
    const app = buildApp();
    const taken = await request(app)
      .put('/api/v1/me')
      .set(as('u2'))
      .send({ username: 'asha', fullName: 'Ravi' });
    expect(taken.status).toBe(409);

    const invalid = await request(app)
      .put('/api/v1/me')
      .set(as('u2'))
      .send({ username: 'a b', fullName: 'Ravi' });
    expect(invalid.status).toBe(400);
  });

  it('validates message requests', async () => {
    const res = await request(buildApp()).get('/api/v1/users/not-a-uuid/messages').set(as('u1'));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_INPUT');
  });

  it('answers a malformed body with 400, not 500', async () => {
    const res = await request(buildApp())
      .put('/api/v1/me')
      .set(as('u2'))
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
  });

  it('lists everyone except the caller', async () => {
    const res = await request(buildApp()).get('/api/v1/users').set(as('u1'));
    expect(res.body).toEqual([]);
  });
});
