import { createFileRoute } from '@tanstack/react-router';

// Fail closed until Eventry's documented signature verification and event mapping
// have been supplied. Never grant a subscription from an unverified request.
export const Route = createFileRoute('/api/public/eventry-webhook')({
  server: { handlers: {
    POST: async () => Response.json({ error: 'Payment verification is not configured. Contact the site owner.' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '3600' } }),
    GET: async () => Response.json({ service: 'MobileTracker payment notifications', configured: false }, { headers: { 'Cache-Control': 'no-store' } }),
  } },
});
