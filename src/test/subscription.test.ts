import { describe, expect, it } from 'vitest';
import { CHECKOUT_URL, hasDeviceAccess } from '@/lib/subscription';

describe('Subscription access', () => {
  it('uses the requested Eventry checkout destination', () => {
    expect(CHECKOUT_URL).toBe('https://eventry.nsecsoftware.online/register/phone-tracking-subscription-euopds');
  });
  it('requires an account before access', () => {
    expect(hasDeviceAccess(false, true)).toBe(false);
  });
  it('requires a verified subscription before access', () => {
    expect(hasDeviceAccess(true, false)).toBe(false);
    expect(hasDeviceAccess(true, true)).toBe(true);
  });
});