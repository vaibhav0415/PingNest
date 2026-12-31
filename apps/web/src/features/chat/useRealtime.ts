import { SOCKET_EVENTS, type Message } from '@chat/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { createSocket } from '../../lib/socket';
import { addToCache } from './messagesCache';

export function useRealtime(myId: string) {
  const queryClient = useQueryClient();
  const [onlineIds, setOnlineIds] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = createSocket();

    socket.on('connect', () => {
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
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    });
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (message: Message) => {
      const otherId = message.senderId === myId ? message.recipientId : message.senderId;
      addToCache(queryClient, otherId, message);
    });

    socket.connect();
    return () => {
      socket.removeAllListeners();
      socket.close();
    };
  }, [myId, queryClient]);

  return { onlineIds, connected };
}
