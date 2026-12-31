import { io } from 'socket.io-client';
import { env } from '../constants/env';
import { supabase } from './supabase';

export const createSocket = () =>
  io(env.apiUrl, {
    autoConnect: false,
    // Called on every (re)connect, so an expired token is never reused.
    auth: (send) => {
      void supabase.auth
        .getSession()
        .then(({ data }) => send({ token: data.session?.access_token }));
    },
  });
