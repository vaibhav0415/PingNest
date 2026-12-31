import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Field, LinkButton } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { ForgotPasswordForm } from './ForgotPasswordForm';

// Read once at load: Supabase reports a bad email link in the URL fragment.
const linkError = new URLSearchParams(window.location.hash.slice(1)).get('error_description');

export function AuthForm() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(linkError ?? '');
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
        {notice && <p className="text-sm text-muted">{notice}</p>}
        <Button disabled={busy}>{isSignup ? 'Sign up' : 'Log in'}</Button>
      </form>
      <div className="flex flex-wrap gap-4">
        <LinkButton onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Sign up'}
        </LinkButton>
        {!isSignup && <LinkButton onClick={() => setForgot(true)}>Forgot password?</LinkButton>}
      </div>
    </Card>
  );
}
