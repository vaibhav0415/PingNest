import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createHttpServer } from './http-server';
import type { MessagesRepository } from './modules/messages/messages.repository';
import type { UsersRepository } from './modules/users/users.repository';

const { server, realtime } = createHttpServer({
  webOrigin: 'http://localhost:5173',
  verifyToken: async (token) => token,
  usersRepository: {} as UsersRepository,
  messagesRepository: {} as MessagesRepository,
});
let url: string;

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  url = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => realtime.close());

// Express and Socket.IO share one server, so each request must get exactly one answer.
describe('http server', () => {
  it('lets Socket.IO answer its own polling requests', async () => {
    const res = await fetch(`${url}/socket.io/?EIO=4&transport=polling`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('"sid"');
  });

  it('still serves the REST API', async () => {
    const res = await fetch(`${url}/api/v1/health`);
    expect(res.status).toBe(200);
  });
});
