import { upsertProfileSchema, type Profile } from '@chat/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field } from '../../components/ui';
import { api } from '../../lib/api';

export function ProfileForm() {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [invalid, setInvalid] = useState('');

  const save = useMutation({
    mutationFn: (body: unknown) => api<Profile>('/me', { method: 'PUT', body }),
    onSuccess: (profile) => queryClient.setQueryData(['me'], profile),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const input = upsertProfileSchema.safeParse({ fullName, username });
    setInvalid(input.success ? '' : (input.error.issues[0]?.message ?? 'Invalid input'));
    if (input.success) save.mutate(input.data);
  }

  return (
    <Card title="Set up your profile">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Field label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <ErrorText>{invalid || save.error?.message}</ErrorText>
        <Button disabled={save.isPending}>Continue</Button>
      </form>
    </Card>
  );
}
