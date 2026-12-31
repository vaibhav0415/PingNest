import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export function AuthForm() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [forgot, setForgot] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    const credentials = { email, password };
    const { data, error } = isSignup
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);

    if (error) setError(error.message);
    else if (!data.session) setNotice('Check your email to confirm your account, then log in.');
    setBusy(false);
  }

  if (forgot) return <ForgotPasswordForm onBack={() => setForgot(false)} />;

  return (
    <Card title={isSignup ? 'Create your account' : 'Welcome back'}>
      <form onSubmit={submit} className="space-y-3">
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ErrorText>{error}</ErrorText>
        {notice && <p className="text-sm text-accent">{notice}</p>}
        <Button disabled={busy}>{isSignup ? 'Sign up' : 'Log in'}</Button>
      </form>
      {!isSignup && (
        <button className="mr-4 text-sm text-slate-400 underline" onClick={() => setForgot(true)}>
          Forgot password?
        </button>
      )}
      <button className="text-sm text-slate-400 underline" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? 'Already have an account? Log in' : 'New here? Sign up'}
      </button>
    </Card>
  );
}
