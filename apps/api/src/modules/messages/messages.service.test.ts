import type { Message, Profile } from '@chat/shared';
import { describe, expect, it } from 'vitest';
import type { UsersRepository } from '../users/users.repository';
import type { MessagesRepository, StoredMessage } from './messages.repository';
import { createMessagesService } from './messages.service';

const profile = (id: string): Profile => ({ id, username: id, fullName: id, avatarUrl: null });

function setup() {
  const stored: StoredMessage[] = [];
  const published: Message[] = [];
  const users = {
    findById: async (id: string) => (id === 'ghost' ? undefined : profile(id)),
  } as UsersRepository;
  const repo: MessagesRepository = {
    findConversation: async () => (stored.length ? 'c1' : undefined),
    ensureConversation: async () => 'c1',
    list: async (_id, limit, before) => {
      const newestFirst = [...stored].reverse();
      const start = before ? newestFirst.findIndex((m) => m.id === before) + 1 : 0;
      return newestFirst.slice(start, start + limit);
    },
    create: async (_id, senderId, body) => {
      const message = { id: `m${stored.length + 1}`, senderId, body, createdAt: '2027-01-01' };
      stored.push(message);
      return message;
    },
  };
  return { published, service: createMessagesService(repo, users, (m) => published.push(m)) };
}

describe('messages service', () => {
  it('saves and publishes a message', async () => {
    const { service, published } = setup();
    const message = await service.send('asha', 'ravi', 'hi');
    expect(message).toMatchObject({ senderId: 'asha', recipientId: 'ravi', body: 'hi' });
    expect(published).toEqual([message]);
  });

  it('pages history from newest to oldest', async () => {
    const { service } = setup();
    for (const body of ['one', 'two', 'three']) await service.send('asha', 'ravi', body);

    const latest = await service.history('ravi', 'asha', { limit: 2 });
    expect(latest.messages.map((m) => m.body)).toEqual(['two', 'three']);
    expect(latest.messages[0]?.recipientId).toBe('ravi');

    const older = await service.history('ravi', 'asha', {
      limit: 2,
      cursor: latest.nextCursor ?? undefined,
    });
    expect(older.messages.map((m) => m.body)).toEqual(['one']);
    expect(older.nextCursor).toBeNull();
  });

  it('refuses to message yourself or a missing user', async () => {
    const { service } = setup();
    await expect(service.send('asha', 'asha', 'hi')).rejects.toMatchObject({ status: 400 });
    await expect(service.send('asha', 'ghost', 'hi')).rejects.toMatchObject({ status: 404 });
  });
});
