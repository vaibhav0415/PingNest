import { SOCKET_EVENTS, type Message } from '@chat/shared';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { io, type Socket } from 'socket.io-client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRealtime } from './socket';

const clients: Socket[] = [];
let url: string;
let realtime: ReturnType<typeof createRealtime>;

beforeEach(async () => {
  const server = createServer();
  realtime = createRealtime(server, {
    webOrigin: 'http://localhost:5173',
    // In tests the token is simply the user ID.
    verifyToken: async (token) => {
      if (!token) throw new Error('invalid');
      return token;
    },
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  url = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  clients.splice(0).forEach((client) => client.close());
  await realtime.close();
});

function connect(token: string) {
  const client = io(url, { auth: { token }, transports: ['websocket'], reconnection: false });
  clients.push(client);
  return client;
}

const next = <T>(client: Socket, event: string) =>
  new Promise<T>((resolve) => client.once(event, resolve));

describe('realtime', () => {
  it('rejects a connection without a valid token', async () => {
    const error = await next<Error>(connect(''), 'connect_error');
    expect(error.message).toBe('UNAUTHORIZED');
  });

  it('delivers a message only to the two people involved', async () => {
    const [asha, ravi, meera] = ['asha', 'ravi', 'meera'].map(connect) as [Socket, Socket, Socket];
    await Promise.all([asha, ravi, meera].map((client) => next(client, 'connect')));

    let leaked = false;
    meera.on(SOCKET_EVENTS.MESSAGE_NEW, () => (leaked = true));
    const received = Promise.all(
      [asha, ravi].map((client) => next<Message>(client, SOCKET_EVENTS.MESSAGE_NEW)),
    );

    realtime.publishMessage({
      id: 'm1',
      senderId: 'asha',
      recipientId: 'ravi',
      body: 'hi',
      createdAt: new Date().toISOString(),
    });

    expect((await received).map((m) => m.body)).toEqual(['hi', 'hi']);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(leaked).toBe(false);
  });

  it('relays typing with the verified sender ID, throttled', async () => {
    const raviId = '00000000-0000-4000-8000-000000000002';
    const [asha, ravi] = ['asha', raviId].map(connect) as [Socket, Socket];
    await Promise.all([asha, ravi].map((client) => next(client, 'connect')));

    const received: unknown[] = [];
    ravi.on(SOCKET_EVENTS.TYPING, (event) => received.push(event));
    for (let i = 0; i < 5; i++) {
      asha.emit(SOCKET_EVENTS.TYPING, { to: raviId, from: 'someone-else' });
    }
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(received).toEqual([{ from: 'asha' }]);
  });

  it('announces who is online', async () => {
    const asha = connect('asha');
    expect(await next<string[]>(asha, SOCKET_EVENTS.PRESENCE_UPDATE)).toEqual(['asha']);

    const joined = next<string[]>(asha, SOCKET_EVENTS.PRESENCE_UPDATE);
    const ravi = connect('ravi');
    expect(await joined).toEqual(['asha', 'ravi']);

    const left = next<string[]>(asha, SOCKET_EVENTS.PRESENCE_UPDATE);
    ravi.close();
    expect(await left).toEqual(['asha']);
  });
});
