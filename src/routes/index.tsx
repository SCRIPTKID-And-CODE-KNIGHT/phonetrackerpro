import { createFileRoute } from '@tanstack/react-router';
import { TrackerDashboard } from '@/components/tracker-dashboard';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'MobileTracker — Device Dashboard' },
    { name: 'description', content: 'Your MobileTracker dashboard for consent-based device monitoring, subscriptions, and authorized phone pairing.' },
    { property: 'og:title', content: 'MobileTracker — Device Dashboard' },
    { property: 'og:description', content: 'Manage your authorized devices and subscription with MobileTracker.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: TrackerDashboard,
});
