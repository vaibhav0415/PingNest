import type { Profile } from '@chat/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { ProfileForm } from '../auth/ProfileForm';
import { ChatWindow } from './ChatWindow';
import { Sidebar } from './Sidebar';
import { useRealtime } from './useRealtime';

export function Home({ profile }: { profile: Profile }) {
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Profile[]>('/users') });
  const [selectedId, setSelectedId] = useState<string>();
  const [editing, setEditing] = useState(false);
  const realtime = useRealtime(profile.id, editing ? undefined : selectedId);
  const selected = users.data?.find((user) => user.id === selectedId);

  function select(id: string) {
    setSelectedId(id);
    realtime.markRead(id);
  }

  function closeEditor() {
    setEditing(false);
    if (selectedId) realtime.markRead(selectedId);
  }

  return (
    <>
      {/* An overlay, so the chat and its live connection stay in place underneath. */}
      {editing && (
        <div className="fixed inset-0 z-10 overflow-y-auto bg-paper">
          <ProfileForm profile={profile} onDone={closeEditor} />
        </div>
      )}
      <main className="flex h-dvh" inert={editing}>
        <Sidebar
          profile={profile}
          users={users.data}
          error={users.error?.message}
          connected={realtime.connected}
          selectedId={selected?.id}
          onlineIds={realtime.onlineIds}
          typingIds={realtime.typingIds}
          unread={realtime.unread}
          onSelect={select}
          onEditProfile={() => setEditing(true)}
          onLogout={() => supabase.auth.signOut()}
        />
        {selected ? (
          <ChatWindow
            key={selected.id}
            other={selected}
            online={realtime.onlineIds.includes(selected.id)}
            typing={realtime.typingIds.includes(selected.id)}
            onTyping={() => realtime.sendTyping(selected.id)}
            onBack={() => setSelectedId(undefined)}
          />
        ) : (
          <div className="hidden flex-1 flex-col items-center justify-center gap-2 md:flex">
            <p className="font-display text-3xl font-bold">Pick a person.</p>
            <p className="text-muted">Your conversation opens here.</p>
          </div>
        )}
      </main>
    </>
  );
}
