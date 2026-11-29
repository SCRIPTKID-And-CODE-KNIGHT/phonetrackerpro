import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema, deviceSchema } from './account.schemas';

export const getAccount = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader('Cache-Control', 'private, no-store');
    const [profile, subscriptions, devices] = await Promise.all([
      context.supabase.from('profiles').select('display_name,avatar_url,preferences').eq('id', context.userId).single(),
      context.supabase.from('subscriptions').select('plan,status,current_period_end').eq('user_id', context.userId).limit(30),
      context.supabase.from('devices').select('id,name,phone,status').eq('user_id', context.userId).order('created_at', { ascending: false }).limit(100),
    ]);
    if (profile.error || subscriptions.error || devices.error) throw new Error('Your account could not be loaded. Please try again.');
    return { profile: profile.data, subscriptions: subscriptions.data, devices: devices.data };
  });

export const saveProfile = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(data => profileSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('profiles').update({ display_name: data.display_name, avatar_url: data.avatar_url, preferences: { timezone: data.timezone } }).eq('id', context.userId);
    if (error) throw new Error('Your profile could not be saved. Please try again.');
    return { success: true };
  });

export const addDevice = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(data => deviceSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { data: paid, error: paymentError } = await context.supabase.from('subscriptions').select('id').eq('user_id', context.userId).eq('status', 'active').gt('current_period_end', new Date().toISOString()).limit(1);
    if (paymentError || !paid?.length) throw new Error('A verified active subscription is required before adding a phone.');
    const { data: device, error } = await context.supabase.from('devices').insert({ user_id: context.userId, name: data.name, phone: data.phone, consent_acknowledged: true, status: 'awaiting_pairing' }).select('id,name,phone,status').single();
    if (error) throw new Error('Your phone could not be added. Please try again.');
    return device;
  });
