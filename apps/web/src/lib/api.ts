import { API_PREFIX } from '@chat/shared';
import { env } from '../constants/env';
import { supabase } from './supabase';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(`${env.apiUrl}${API_PREFIX}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session?.access_token ?? ''}`,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.error?.message ?? 'Request failed');
  return json as T;
}
