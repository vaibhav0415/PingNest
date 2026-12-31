import { upsertProfileSchema, type Profile, type UpsertProfileInput } from '@chat/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field, LinkButton } from '../../components/ui';
import { api } from '../../lib/api';

/** Creates the profile on first login, or edits it when `profile` is given. */
export function ProfileForm({ profile, onDone }: { profile?: Profile; onDone?: () => void }) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [invalid, setInvalid] = useState('');

  const save = useMutation({
    mutationFn: (body: UpsertProfileInput) => api<Profile>('/me', { method: 'PUT', body }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['me'], saved);
      onDone?.();
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const input = upsertProfileSchema.safeParse({ fullName, username });
    setInvalid(input.success ? '' : (input.error.issues[0]?.message ?? 'Invalid input'));
    if (input.success) save.mutate(input.data);
  }

  return (
    <Card title={profile ? 'Edit your profile' : 'Set up your profile'}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Field label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <ErrorText>{invalid || save.error?.message}</ErrorText>
        <Button disabled={save.isPending}>{profile ? 'Save' : 'Continue'}</Button>
      </form>
      {onDone && <LinkButton onClick={onDone}>Cancel</LinkButton>}
    </Card>
  );
}
