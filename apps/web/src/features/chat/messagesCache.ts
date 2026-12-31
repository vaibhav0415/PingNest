import type { Message, MessagePage } from '@chat/shared';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';

export const messagesKey = (otherId: string) => ['messages', otherId] as const;

/** Adds a message to a loaded conversation. Safe to call twice for the same message. */
export function addToCache(client: QueryClient, otherId: string, message: Message) {
  const queryKey = messagesKey(otherId);
  if (client.getQueryState(queryKey)?.fetchStatus !== 'fetching') {
    append(client, otherId, message);
    return;
  }
  // The response on its way may predate this message and would overwrite it.
  void client.cancelQueries({ queryKey }).then(() => {
    append(client, otherId, message);
    return client.invalidateQueries({ queryKey });
  });
}

function append(client: QueryClient, otherId: string, message: Message) {
  client.setQueryData<InfiniteData<MessagePage>>(messagesKey(otherId), (data) => {
    const [latest, ...older] = data?.pages ?? [];
    if (!data || !latest) return data;
    if (data.pages.some((page) => page.messages.some((m) => m.id === message.id))) return data;
    return { ...data, pages: [{ ...latest, messages: [...latest.messages, message] }, ...older] };
  });
}
