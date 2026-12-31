import { SOCKET_EVENTS, type Message, type Profile } from '@chat/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { createSocket } from '../../lib/socket';
import { addToCache } from './messagesCache';

const TYPING_VISIBLE_MS = 3000;
const TYPING_SEND_EVERY_MS = 1500;
const MAX_RETRY_MS = 30_000;

export function useRealtime(myId: string, activeId: string | undefined) {
  const queryClient = useQueryClient();
  const [onlineIds, setOnlineIds] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [typingIds, setTypingIds] = useState<string[]>([]);
  const [unread, setUnread] = useState<Record<string, number>>({});
  const socketRef = useRef<Socket>(null);
  const activeRef = useRef(activeId);
  const lastTypingSent = useRef(0);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;
    const timers = new Map<string, ReturnType<typeof setTimeout>>();

    const stopTyping = (id: string) => {
      clearTimeout(timers.get(id));
      setTypingIds((ids) => ids.filter((other) => other !== id));
    };

    let retry: ReturnType<typeof setTimeout>;
    let retryMs = 1000;

    socket.on('connect_error', () => {
      // Socket.IO does not retry by itself when the server rejects the handshake.
      if (socket.active) return;
      retry = setTimeout(() => socket.connect(), retryMs);
      retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
    });
    socket.on('connect', () => {
      retryMs = 1000;
      setConnected(true);
      // Catch up on anything sent while we were disconnected.
      void queryClient.invalidateQueries({ queryKey: ['messages'] });
    });
    socket.on('disconnect', () => {
      setConnected(false);
      setOnlineIds([]);
    });
    socket.on(SOCKET_EVENTS.PRESENCE_UPDATE, (ids: string[]) => {
      setOnlineIds(ids);
      // Picks up people who signed up after the list was loaded.
      const known = queryClient.getQueryData<Profile[]>(['users']);
      if (known && ids.some((id) => id !== myId && !known.some((user) => user.id === id))) {
        void queryClient.invalidateQueries({ queryKey: ['users'] });
      }
    });
    socket.on(SOCKET_EVENTS.TYPING, ({ from }: { from: string }) => {
      stopTyping(from);
      setTypingIds((ids) => [...ids, from]);
      timers.set(
        from,
        setTimeout(() => stopTyping(from), TYPING_VISIBLE_MS),
      );
    });
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (message: Message) => {
      const mine = message.senderId === myId;
      const otherId = mine ? message.recipientId : message.senderId;
      addToCache(queryClient, otherId, message);
      if (mine) return;
      stopTyping(otherId);
      if (otherId !== activeRef.current) {
        setUnread((counts) => ({ ...counts, [otherId]: (counts[otherId] ?? 0) + 1 }));
      }
    });

    socket.connect();
    return () => {
      clearTimeout(retry);
      timers.forEach(clearTimeout);
      socket.removeAllListeners();
      socket.close();
    };
  }, [myId, queryClient]);

  const sendTyping = useCallback((to: string) => {
    const now = Date.now();
    if (!socketRef.current?.connected || now - lastTypingSent.current < TYPING_SEND_EVERY_MS)
      return;
    lastTypingSent.current = now;
    socketRef.current.emit(SOCKET_EVENTS.TYPING, { to });
  }, []);

  const markRead = useCallback((id: string) => {
    setUnread(({ [id]: _read, ...rest }) => rest);
  }, []);

  return { onlineIds, connected, typingIds, unread, sendTyping, markRead };
}
