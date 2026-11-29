import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { getAccount } from '@/lib/account.functions';

export function useTrackerAccount() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const fetchAccount = useServerFn(getAccount);
  useEffect(() => {
    let mounted = true;
    const verify = async () => {
      const { data } = await supabase.auth.getUser();
      if (mounted) { setUser(data.user); setReady(true); }
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { void verify(); });
    void verify();
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);
  const account = useQuery({ queryKey: ['tracker-account', user?.id], queryFn: () => fetchAccount(), enabled: ready && user !== null, retry: 1 });
  const subscribed = account.data?.subscriptions.some(s => s.status === 'active' && s.current_period_end !== null && Date.parse(s.current_period_end) > Date.now()) ?? false;
  const reload = () => queryClient.invalidateQueries({ queryKey: ['tracker-account'] });
  const signOut = async () => { const { error } = await supabase.auth.signOut(); if (error) throw error; queryClient.removeQueries({ queryKey: ['tracker-account'] }); setUser(null); };
  return { user, ready, account, subscribed, reload, signOut };
}
export type TrackerAccount = ReturnType<typeof useTrackerAccount>;
