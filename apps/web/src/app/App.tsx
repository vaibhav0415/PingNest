import type { Profile } from '@chat/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button, Card, ErrorText } from '../components/ui';
import { AuthForm } from '../features/auth/AuthForm';
import { NewPasswordForm } from '../features/auth/NewPasswordForm';
import { ProfileForm } from '../features/auth/ProfileForm';
import { useSession } from '../features/auth/useSession';
import { Home } from '../features/chat/Home';
import { api, ApiError } from '../lib/api';

export function App() {
  const session = useSession();
  const queryClient = useQueryClient();
  const [resetting, setResetting] = useState(() =>
    new URLSearchParams(window.location.search).has('reset'),
  );

  function finishReset() {
    window.history.replaceState(null, '', '/');
    setResetting(false);
  }

  // Never show one account's cached data to the next.
  useEffect(() => {
    if (session === null) queryClient.clear();
  }, [session, queryClient]);

  if (session === undefined) return <Card title="Loading...">{null}</Card>;
  if (!session) return <AuthForm />;
  return resetting ? <NewPasswordForm onDone={finishReset} /> : <SignedIn />;
}

function SignedIn() {
  const me = useQuery({ queryKey: ['me'], queryFn: () => api<Profile>('/me'), retry: false });

  if (me.data) return <Home profile={me.data} />;
  if (me.isPending) return <Card title="Loading...">{null}</Card>;
  if (me.error instanceof ApiError && me.error.status === 404) return <ProfileForm />;
  return (
    <Card title="Could not reach the server">
      <ErrorText>{me.error?.message}</ErrorText>
      <Button onClick={() => me.refetch()}>Try again</Button>
    </Card>
  );
}
