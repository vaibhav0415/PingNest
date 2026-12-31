import type { Profile } from '@chat/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ErrorText } from '../../components/ui';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { ChatWindow } from './ChatWindow';
import { useRealtime } from './useRealtime';

export function Home({ profile }: { profile: Profile }) {
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Profile[]>('/users') });
  const { onlineIds, connected } = useRealtime(profile.id);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = users.data?.find((user) => user.id === selectedId);

  return (
    <main className="flex h-dvh bg-slate-950 text-slate-100">
      <aside
        className={`w-full flex-col border-r border-slate-800 bg-slate-900 md:flex md:w-72 ${selected ? 'hidden' : 'flex'}`}
      >
        <header className="border-b border-slate-800 p-4">
          <h1 className="text-xl font-semibold">
            Ping<span className="text-accent">Nest</span>
          </h1>
          <p className="text-sm text-slate-400">@{profile.username}</p>
          {!connected && <p className="text-xs text-amber-400">Connecting...</p>}
        </header>

        <ul className="flex-1 overflow-y-auto">
          {users.data?.map((user) => (
            <li key={user.id}>
              <button
                className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-800 ${user.id === selectedId ? 'bg-slate-800' : ''}`}
                onClick={() => setSelectedId(user.id)}
              >
                <span
                  className={`size-2 rounded-full ${onlineIds.includes(user.id) ? 'bg-green-400' : 'bg-slate-600'}`}
                  title={onlineIds.includes(user.id) ? 'Online' : 'Offline'}
                />
                <span>
                  {user.fullName} <span className="text-sm text-slate-500">@{user.username}</span>
                </span>
              </button>
            </li>
          ))}
          {users.data?.length === 0 && <li className="p-4 text-slate-400">No other users yet.</li>}
        </ul>
        <ErrorText>{users.error?.message}</ErrorText>

        <button
          className="border-t border-slate-800 p-3 text-sm text-slate-400 hover:text-slate-100"
          onClick={() => supabase.auth.signOut()}
        >
          Log out
        </button>
      </aside>

      {selected ? (
        <ChatWindow
          key={selected.id}
          other={selected}
          online={onlineIds.includes(selected.id)}
          onBack={() => setSelectedId(undefined)}
        />
      ) : (
        <p className="hidden flex-1 items-center justify-center text-slate-500 md:flex">
          Pick someone to start chatting.
        </p>
      )}
    </main>
  );
}
