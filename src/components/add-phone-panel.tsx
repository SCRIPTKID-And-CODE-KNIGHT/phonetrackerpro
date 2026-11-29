import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Smartphone, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { addDevice } from '@/lib/account.functions';
import { deviceSchema } from '@/lib/account.schemas';
import type { TrackerAccount } from '@/hooks/use-tracker-account';

export function AddPhonePanel({ account, onAccount, onSubscribe }: { account: TrackerAccount; onAccount: () => void; onSubscribe: () => void }) {
  const [error, setError] = useState('');
  const create = useServerFn(addDevice);
  const save = useMutation({ mutationFn: create, onSuccess: () => { void account.reload(); }, onError: e => setError(e.message) });
  if (!account.user || !account.subscribed) return <div className="dialog-body"><Smartphone className="dialog-illustration" /><h3>Pair an authorized phone</h3><p>Create your account and activate a subscription before adding a phone. The device owner must approve pairing on the phone itself.</p><div className="inline-note"><ShieldCheck /> A phone number alone cannot provide location, messages, or calls. Live device pairing is not connected yet.</div><Button onClick={account.user ? onSubscribe : onAccount}>{account.user ? 'Choose a subscription' : 'Create your account'}<ArrowRight /></Button></div>;
  if (save.isSuccess) return <div className="dialog-body"><ShieldCheck className="dialog-illustration"/><h3>Phone saved — pairing required</h3><p>{save.data.name} is awaiting device pairing. No monitoring is active. Device integration must be configured before the owner can approve pairing.</p></div>;
  return <div className="account-panel"><form onSubmit={event => {
    event.preventDefault(); setError(''); const f = new FormData(event.currentTarget);
    const parsed = deviceSchema.safeParse({ name: f.get('name'), phone: f.get('phone'), consent: f.get('consent') === 'on' });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the phone details.'); return; }
    save.mutate({ data: parsed.data });
  }}><label>Device name<input name="name" required maxLength={100} placeholder="My phone" /></label><label>Phone number<input name="phone" type="tel" required maxLength={16} placeholder="+12025550123" /></label><label className="checkbox-label"><input name="consent" type="checkbox" required />I own this phone or have the owner’s explicit permission.</label><div className="inline-note">Saving a phone does not enable tracking. Pairing and permission on the phone are still required.</div>{error && <p className="form-error" role="alert">{error}</p>}<Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Add phone for pairing'}</Button></form></div>;
}
