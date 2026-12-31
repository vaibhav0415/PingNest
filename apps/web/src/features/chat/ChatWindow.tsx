import type { Message, MessagePage, Profile } from '@chat/shared';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Avatar } from '../../components/Avatar';
import { ErrorText, LinkButton } from '../../components/ui';
import { api } from '../../lib/api';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { addToCache, messagesKey } from './messagesCache';

interface Props {
  other: Profile;
  online: boolean;
  typing: boolean;
  onTyping: () => void;
  onBack: () => void;
}

export function ChatWindow({ other, online, typing, onTyping, onBack }: Props) {
  const queryClient = useQueryClient();
  const path = `/users/${other.id}/messages`;

  const history = useInfiniteQuery({
    queryKey: messagesKey(other.id),
    queryFn: ({ pageParam }) => api<MessagePage>(pageParam ? `${path}?cursor=${pageParam}` : path),
    initialPageParam: '',
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  // Pages arrive newest first; show them oldest first.
  const messages = history.data?.pages.toReversed().flatMap((page) => page.messages) ?? [];

  const send = useMutation({
    mutationFn: (body: string) => api<Message>(path, { method: 'POST', body: { body } }),
    onSuccess: (message) => addToCache(queryClient, other.id, message),
  });

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-line bg-card p-3">
        <button className="px-1 text-xl md:hidden" onClick={onBack} aria-label="Back to people">
          ←
        </button>
        <Avatar user={other} online={online} />
        <div>
          <h2 className="font-display font-semibold">{other.fullName}</h2>
          <p className="text-xs text-muted" aria-live="polite">
            {typing ? 'typing...' : online ? 'Online' : 'Offline'}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-4">
        {history.hasNextPage && (
          <div className="text-center">
            <LinkButton
              disabled={history.isFetchingNextPage}
              onClick={() => history.fetchNextPage()}
            >
              Load older messages
            </LinkButton>
          </div>
        )}
        {history.isPending && <p className="text-center text-muted">Loading...</p>}
        {history.isSuccess && messages.length === 0 && (
          <p className="text-center text-muted">A blank page. Say hello to {other.fullName}.</p>
        )}
        <MessageList messages={messages} otherId={other.id} />
      </div>

      <footer className="space-y-2 border-t border-line bg-card p-3">
        <ErrorText>{send.error?.message ?? history.error?.message}</ErrorText>
        <Composer sending={send.isPending} onSend={send.mutateAsync} onTyping={onTyping} />
      </footer>
    </section>
  );
}
