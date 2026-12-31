import { LIMITS, type Message, type MessagePage, type Profile } from '@chat/shared';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ErrorText } from '../../components/ui';
import { api } from '../../lib/api';
import { addToCache, messagesKey } from './messagesCache';

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function ChatWindow({
  other,
  online,
  onBack,
}: {
  other: Profile;
  online: boolean;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const path = `/users/${other.id}/messages`;

  const history = useInfiniteQuery({
    queryKey: messagesKey(other.id),
    queryFn: ({ pageParam }) => api<MessagePage>(pageParam ? `${path}?cursor=${pageParam}` : path),
    initialPageParam: '',
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  // Pages arrive newest first; show them oldest first.
  const messages = history.data?.pages.toReversed().flatMap((page) => page.messages) ?? [];
  const lastId = messages.at(-1)?.id;

  // Scroll down for new messages, but not when older ones are loaded.
  // Braces matter: some browsers return a promise here, and React would treat it as a cleanup.
  useEffect(() => {
    bottom.current?.scrollIntoView();
  }, [lastId]);

  const send = useMutation({
    mutationFn: (body: string) => api<Message>(path, { method: 'POST', body: { body } }),
    onSuccess: (message) => {
      addToCache(queryClient, other.id, message);
      setDraft('');
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.trim() && !send.isPending) send.mutate(draft);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-slate-800 p-4">
        <button className="text-slate-400 md:hidden" onClick={onBack} aria-label="Back to people">
          ←
        </button>
        <div>
          <p className="font-medium">{other.fullName}</p>
          <p className={`text-xs ${online ? 'text-green-400' : 'text-slate-500'}`}>
            {online ? 'Online' : 'Offline'}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {history.hasNextPage && (
          <button
            className="mx-auto block text-sm text-accent underline"
            disabled={history.isFetchingNextPage}
            onClick={() => history.fetchNextPage()}
          >
            Load older messages
          </button>
        )}
        {history.isPending && <p className="text-center text-slate-500">Loading...</p>}
        {history.isSuccess && messages.length === 0 && (
          <p className="text-center text-slate-500">Say hello to {other.fullName}.</p>
        )}
        {messages.map((message) => {
          const mine = message.senderId !== other.id;
          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 ${mine ? 'bg-accent text-slate-950' : 'bg-slate-800'}`}
              >
                <p className="break-words whitespace-pre-wrap">{message.body}</p>
                <p className="text-right text-[10px] opacity-60">{formatTime(message.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <form onSubmit={submit} className="space-y-2 border-t border-slate-800 p-3">
        <ErrorText>{send.error?.message ?? history.error?.message}</ErrorText>
        <div className="flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-full border border-slate-700 bg-slate-950 px-4 py-2 outline-none focus:border-accent"
            placeholder="Type a message"
            aria-label="Message"
            maxLength={LIMITS.MESSAGE_MAX_LENGTH}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            className="rounded-full bg-accent px-4 font-medium text-slate-950 disabled:opacity-50"
            disabled={!draft.trim() || send.isPending}
          >
            Send
          </button>
        </div>
      </form>
    </section>
  );
}
