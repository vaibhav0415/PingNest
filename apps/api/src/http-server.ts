import { createServer } from 'node:http';
import { createApp, type AppDeps } from './app';
import { createRealtime } from './realtime/socket';

export function createHttpServer(deps: Omit<AppDeps, 'publishMessage'>) {
  const app = createApp({
    ...deps,
    publishMessage: (message) => realtime.publishMessage(message),
  });
  // Express must be attached first: Socket.IO then takes over /socket.io and passes the rest on.
  const server = createServer(app);
  const realtime = createRealtime(server, deps);
  return { server, realtime };
}
