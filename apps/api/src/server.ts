import { createServer } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';

const server = createServer(createApp());

server.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});
