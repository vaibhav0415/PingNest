import type { Message } from '@chat/shared';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { conversations, messages } from '../../db/schema';

export type StoredMessage = Omit<Message, 'recipientId'>;

export interface MessagesRepository {
  findConversation(userId: string, otherId: string): Promise<string | undefined>;
  ensureConversation(userId: string, otherId: string): Promise<string>;
  /** Newest first, strictly older than the `before` message when given. */
  list(conversationId: string, limit: number, before?: string): Promise<StoredMessage[]>;
  create(conversationId: string, senderId: string, body: string): Promise<StoredMessage>;
}

// The database requires user_a < user_b, so each pair has exactly one conversation.
const toPair = (first: string, second: string) => {
  const [userA, userB] = first < second ? [first, second] : [second, first];
  return { userA, userB };
};

const columns = {
  id: messages.id,
  senderId: messages.senderId,
  body: messages.body,
  createdAt: messages.createdAt,
};

const toMessage = (row: { id: string; senderId: string; body: string; createdAt: Date }) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
});

export function createMessagesRepository(db: Db): MessagesRepository {
  async function findConversation(userId: string, otherId: string) {
    const { userA, userB } = toPair(userId, otherId);
    const [row] = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(eq(conversations.userA, userA), eq(conversations.userB, userB)));
    return row?.id;
  }

  return {
    findConversation,
    async ensureConversation(userId, otherId) {
      await db.insert(conversations).values(toPair(userId, otherId)).onConflictDoNothing();
      const id = await findConversation(userId, otherId);
      if (!id) throw new Error('Conversation was not created');
      return id;
    },
    async list(conversationId, limit, before) {
      // Compared inside the database to keep microsecond precision.
      const olderThanCursor = before
        ? sql`(${messages.createdAt}, ${messages.id}) < (select m.created_at, m.id from messages m where m.id = ${before} and m.conversation_id = ${conversationId})`
        : undefined;
      const rows = await db
        .select(columns)
        .from(messages)
        .where(and(eq(messages.conversationId, conversationId), olderThanCursor))
        .orderBy(desc(messages.createdAt), desc(messages.id))
        .limit(limit);
      return rows.map(toMessage);
    },
    async create(conversationId, senderId, body) {
      const [row] = await db
        .insert(messages)
        .values({ conversationId, senderId, body })
        .returning(columns);
      if (!row) throw new Error('Message insert returned no row');
      return toMessage(row);
    },
  };
}
