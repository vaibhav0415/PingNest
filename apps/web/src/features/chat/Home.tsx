import type { Profile } from '@chat/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, ErrorText } from '../../components/ui';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';

export function Home({ profile }: { profile: Profile }) {
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Profile[]>('/users') });

  return (
    <Card title={`Hi ${profile.fullName} (@${profile.username})`}>
      <ErrorText>{users.error?.message}</ErrorText>
      {users.data?.length === 0 && <p className="text-sm text-slate-400">No other users yet.</p>}
      <ul className="divide-y divide-slate-800">
        {users.data?.map((user) => (
          <li key={user.id} className="py-2">
            {user.fullName} <span className="text-slate-500">@{user.username}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-500">Messaging is coming next.</p>
      <Button onClick={() => supabase.auth.signOut()}>Log out</Button>
    </Card>
  );
}
