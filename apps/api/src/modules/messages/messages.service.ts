import { LIMITS, type Message, type MessagePage } from '@chat/shared';
import { HttpError } from '../../utils/http-error';
import type { UsersRepository } from '../users/users.repository';
import type { MessagesRepository, StoredMessage } from './messages.repository';

export type PublishMessage = (message: Message) => void;

export function createMessagesService(
  repo: MessagesRepository,
  users: UsersRepository,
  publish: PublishMessage,
) {
  async function assertCanChat(userId: string, otherId: string) {
    if (userId === otherId) {
      throw new HttpError(400, 'INVALID_RECIPIENT', 'You cannot message yourself');
    }
    const [me, other] = await Promise.all([users.findById(userId), users.findById(otherId)]);
    if (!me) throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not set up yet');
    if (!other) throw new HttpError(404, 'USER_NOT_FOUND', 'User not found');
  }

  const withRecipient = (message: StoredMessage, userId: string, otherId: string): Message => ({
    ...message,
    recipientId: message.senderId === userId ? otherId : userId,
  });

  return {
    async history(
      userId: string,
      otherId: string,
      options: { cursor?: string; limit?: number },
    ): Promise<MessagePage> {
      await assertCanChat(userId, otherId);
      const conversationId = await repo.findConversation(userId, otherId);
      if (!conversationId) return { messages: [], nextCursor: null };

      const limit = options.limit ?? LIMITS.PAGE_SIZE;
      // One extra row tells us whether an older page exists.
      const rows = await repo.list(conversationId, limit + 1, options.cursor);
      const page = rows.slice(0, limit);

      return {
        messages: page.map((m) => withRecipient(m, userId, otherId)).reverse(),
        nextCursor: rows.length > limit ? (page.at(-1)?.id ?? null) : null,
      };
    },
    async send(userId: string, otherId: string, body: string) {
      await assertCanChat(userId, otherId);
      const conversationId = await repo.ensureConversation(userId, otherId);
      const stored = await repo.create(conversationId, userId, body);
      const message = withRecipient(stored, userId, otherId);
      publish(message);
      return message;
    },
  };
}

export type MessagesService = ReturnType<typeof createMessagesService>;
