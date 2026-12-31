import type { Message } from '@chat/shared';
import { useEffect, useRef } from 'react';
import { formatDay, formatTime } from './format';

export function MessageList({ messages, otherId }: { messages: Message[]; otherId: string }) {
  const bottom = useRef<HTMLDivElement>(null);
  const last = messages.at(-1);
  const lastId = last?.id;
  const lastIsMine = last !== undefined && last.senderId !== otherId;
  const shownId = useRef<string>(undefined);

  // Braces matter: some browsers return a promise here, and React would treat it as a cleanup.
  // Depends on the last message only, so loading older ones does not move the view.
  useEffect(() => {
    const list = bottom.current?.parentElement;
    if (!list || !lastId) return;
    // Do not pull someone away from older messages they are reading.
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 250;
    if (!shownId.current || lastIsMine || nearBottom) bottom.current?.scrollIntoView();
    shownId.current = lastId;
  }, [lastId, lastIsMine]);

  return (
    <>
      {messages.map((message, index) => {
        const mine = message.senderId !== otherId;
        const day = formatDay(message.createdAt);
        const previous = messages[index - 1];
        const newDay = !previous || formatDay(previous.createdAt) !== day;
        return (
          <div key={message.id}>
            {newDay && (
              <p className="my-3 flex items-center gap-3 text-xs font-medium text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                {day}
              </p>
            )}
            <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-lg px-3 py-2 ${mine ? 'rounded-br-none bg-accent text-accent-ink' : 'rounded-bl-none border border-line bg-card'}`}
              >
                <p className="break-words whitespace-pre-wrap">{message.body}</p>
                <p className="text-right text-[11px] opacity-70">{formatTime(message.createdAt)}</p>
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottom} />
    </>
  );
}
