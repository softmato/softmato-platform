/**
 * Copy for the home page's "What we do" sphere (`services-sphere.tsx`).
 *
 * One tile per kind of work, one plain sentence each. Written the way the
 * founder asked on 2026-12-05: simple words, short sentences, as someone here
 * would say it, and nothing a client could not check.
 *
 * Payments are not a tile: they have their own section further down, and the
 * page says each thing once.
 */
export const SPHERE_HEADING =
  'Everything you need to get your business online.';

export const SPHERE_LEDE =
  'Drag the globe, or wait and it turns by itself. Each tile is one thing we do.';

export interface SphereService {
  title: string;
  description: string;
  /** A real photo from the Google Flow set in `public/home/photos`. */
  image: string;
  /** A short looping clip that plays over the tile once it is in front. */
  clip?: string;
}

const photo = (name: string) => `/home/photos/${name}.webp`;
const clip = (name: string) => `/home/clips/${name}.mp4`;

export const SPHERE_SERVICES: SphereService[] = [
  {
    title: 'Website development',
    description:
      'Company websites, online shops and web apps. Fast, safe and easy to update.',
    image: photo('dev-typing'),
    clip: clip('typing'),
  },
  {
    title: 'App development',
    description:
      'Android and iPhone apps from one codebase, with the server and admin panel behind them.',
    image: photo('app-testing'),
  },
  {
    title: 'Website design',
    description:
      'Clean pages that look right on phone and laptop. You see the design before we build it.',
    image: photo('wireframes'),
    clip: clip('wireframes'),
  },
  {
    title: 'App design',
    description:
      'Screens that are easy to use. We check the flow with you before any code is written.',
    image: photo('tablet-design'),
  },
  {
    title: 'SEO',
    description:
      'We set up your site so Google can read it, so people find you when they search.',
    image: photo('seo-laptop'),
  },
  {
    title: 'Digital marketing',
    description:
      'Social media, ads and email that bring customers, with a simple report every month.',
    image: photo('social-shoot'),
  },
  {
    title: 'Online shops',
    description:
      'Sell online with eSewa, Khalti and cash on delivery. Orders and stock in one place.',
    image: photo('parcel'),
  },
  {
    title: 'Custom software',
    description:
      'Billing, stock, booking or school systems, made for the way your business works.',
    image: photo('billing-tablet'),
  },
  {
    title: 'Dashboards and reports',
    description:
      'See sales, stock and customers on one screen, updated every day.',
    image: photo('analytics-laptop'),
  },
  {
    title: 'AI chat assistants',
    description:
      'A helper on your site or WhatsApp that answers common questions, day and night.',
    image: photo('chat-assistant'),
  },
  {
    title: 'Databases',
    description:
      'Your data stored safely, backed up every day, and quick to search.',
    image: photo('storage-array'),
  },
  {
    title: 'Servers and hosting',
    description:
      'We host it, renew the domain, take backups and fix problems after launch.',
    image: photo('server-cables'),
    clip: clip('servers'),
  },
];
