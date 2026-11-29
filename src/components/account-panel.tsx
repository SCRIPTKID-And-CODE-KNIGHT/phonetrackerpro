import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { ArrowRight, CheckCircle, LockKeyhole, LogOut, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { saveProfile } from '@/lib/account.functions';
import { profileSchema } from '@/lib/account.schemas';
import type { TrackerAccount } from '@/hooks/use-tracker-account';

export function AccountPanel({ account, initialSignIn, onSubscribe }: { account: TrackerAccount; initialSignIn: boolean; onSubscribe: () => void }) {
  const [mode, setMode] = useState(initialSignIn ? 'signin' : 'signup');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const updateProfile = useServerFn(saveProfile);
  const save = useMutation({ mutationFn: updateProfile, onSuccess: () => { setMessage('Your profile is saved.'); void account.reload(); }, onError: () => setError('Your profile could not be saved. Please try again.') });
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    try {
      if (mode === 'signup') {
        const { error: authError, data } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: String(form.get('name') ?? '').trim().slice(0, 100) } } });
        if (authError) throw authError;
        setMessage(data.session ? 'Account created. Choose your subscription to continue.' : 'Check your email to confirm your account, then sign in and choose a subscription.');
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        onSubscribe();
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.'); }
    finally { setBusy(false); }
  };
  const social = async (provider: 'google' | 'lovable') => {
    setBusy(true); setError('');
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) { setError(result.error.message); return; } if (!result.redirected) onSubscribe(); }
    catch { setError('Sign-in could not be completed. Please try again.'); }
    finally { setBusy(false); }
  };
  if (account.user) return <div className="account-panel">
    <div className="profile-identity"><UserRound /><div><strong>{account.account.data?.profile.display_name || 'Your account'}</strong><span>{account.user.email}</span></div></div>
    {account.account.isPending ? <p>Loading your profile…</p> : account.account.isError ? <><p role="alert">Your profile could not be loaded.</p><Button onClick={() => void account.reload()}>Try again</Button></> : <form key={account.account.data?.profile.display_name} onSubmit={event => {
      event.preventDefault(); setError(''); setMessage(''); const f = new FormData(event.currentTarget);
      const parsed = profileSchema.safeParse({ display_name: f.get('display_name'), avatar_url: f.get('avatar_url'), timezone: f.get('timezone') });
      if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your profile details.'); return; }
      save.mutate({ data: parsed.data });
    }}>
      <label>Display name<input name="display_name" required maxLength={100} defaultValue={account.account.data?.profile.display_name} /></label>
      <label>Avatar image URL<input name="avatar_url" type="url" maxLength={2048} placeholder="https://…" defaultValue={account.account.data?.profile.avatar_url} /></label>
      <label>Timezone preference<input name="timezone" required maxLength={100} defaultValue={String((account.account.data?.profile.preferences as { timezone?: string } | null)?.timezone ?? 'UTC')} /></label>
      <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save profile'}</Button>
    </form>}
    <div className="settings-row"><span>{account.subscribed ? 'Subscription active' : 'No verified subscription'}</span><Button variant="outline" onClick={onSubscribe}>Subscription plans</Button></div>
    {message && <p className="form-success" role="status">{message}</p>}{error && <p className="form-error" role="alert">{error}</p>}
    <Button variant="ghost" onClick={() => {void account.signOut().catch(() => setError('Sign-out failed. Try again.'));}}><LogOut /> Sign out</Button>
  </div>;
  return <div className="account-panel">
    <div className="auth-progress"><span className="current">1. Account</span><Chevron /><span>2. Subscription</span><Chevron /><span>3. Add phone</span></div>
    <div className="auth-tabs"><Button variant={mode === 'signup' ? 'secondary' : 'ghost'} onClick={() => {setMode('signup');setMessage('');setError('');}}>Create account</Button><Button variant={mode === 'signin' ? 'secondary' : 'ghost'} onClick={() => {setMode('signin');setMessage('');setError('');}}>Sign in</Button></div>
    <form onSubmit={submit}>
      {mode === 'signup' && <label>Display name<input name="name" autoComplete="name" required maxLength={100} placeholder="Your name" /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
      <label>Password<input name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} placeholder="At least 8 characters" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status"><CheckCircle size={18}/>{message}</p>}
      <Button type="submit" disabled={busy || !account.ready}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}<ArrowRight /></Button>
    </form>
    <div className="auth-divider">or</div>
    <Button variant="outline" className="social-button" disabled={busy} onClick={() => void social('google')}><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
    <Button variant="outline" className="social-button" disabled={busy} onClick={() => void social('lovable')}><LovableMark />Continue with Lovable</Button>
    <p className="auth-footnote"><LockKeyhole /> Your subscription is verified before device access is enabled.</p>
  </div>;
}
function Chevron() { return <span aria-hidden="true">›</span>; }
