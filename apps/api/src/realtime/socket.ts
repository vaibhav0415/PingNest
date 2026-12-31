import { SOCKET_EVENTS, type Message } from '@chat/shared';
import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { VerifyToken } from '../middleware/auth';
import { Presence } from './presence';

export function createRealtime(
  httpServer: HttpServer,
  { webOrigin, verifyToken }: { webOrigin: string; verifyToken: VerifyToken },
) {
  const io = new Server(httpServer, { cors: { origin: webOrigin } });
  const presence = new Presence();
  const broadcastPresence = () => io.emit(SOCKET_EVENTS.PRESENCE_UPDATE, presence.onlineUserIds());

  // The user ID comes from the verified token, never from the client.
  io.use(async (socket, next) => {
    try {
      socket.data.userId = await verifyToken(String(socket.handshake.auth.token ?? ''));
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket) => {
    const userId: string = socket.data.userId;
    void socket.join(userId);
    presence.add(userId, socket.id);
    broadcastPresence();

    socket.on('disconnect', () => {
      presence.remove(userId, socket.id);
      broadcastPresence();
    });
  });

  return {
    /** Delivers to every tab of both people. */
    publishMessage(message: Message) {
      io.to([message.recipientId, message.senderId]).emit(SOCKET_EVENTS.MESSAGE_NEW, message);
    },
    close: () => io.close(),
  };
}
