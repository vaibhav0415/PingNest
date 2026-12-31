import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field } from '../../components/ui';
import { supabase } from '../../lib/supabase';

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/?reset=1`,
    });
    if (error) setError(error.message);
    else setSent(true);
    setBusy(false);
  }

  return (
    <Card title="Reset your password">
      <form onSubmit={submit} className="space-y-3">
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <ErrorText>{error}</ErrorText>
        {sent && (
          <p className="text-sm text-accent">If an account exists, a reset link is on its way.</p>
        )}
        <Button disabled={busy}>Send reset link</Button>
      </form>
      <button className="text-sm text-slate-400 underline" onClick={onBack}>
        Back to log in
      </button>
    </Card>
  );
}
