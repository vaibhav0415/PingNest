import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field } from '../../components/ui';
import { supabase } from '../../lib/supabase';

export function NewPasswordForm({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(error.message);
    else onDone();
  }

  return (
    <Card title="Choose a new password">
      <form onSubmit={submit} className="space-y-3">
        <Field
          label="New password"
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>Save password</Button>
      </form>
    </Card>
  );
}
