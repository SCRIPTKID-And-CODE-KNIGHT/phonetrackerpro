export const CHECKOUT_URL = 'https://eventry.nsecsoftware.online/register/phone-tracking-subscription-euopds';

// Checkout navigation alone is never evidence of payment.
export function hasDeviceAccess(signedIn: boolean, subscriptionVerified: boolean): boolean {
  return signedIn && subscriptionVerified;
}