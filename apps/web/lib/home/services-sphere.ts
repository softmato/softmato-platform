import type { ToneSentence } from './tone';

/**
 * Copy for the home page's "What we do" globe (`services-sphere.tsx`).
 *
 * Each tile is something a business gets from working with us, said as the
 * owner would feel it, not as a tech list: the founder asked on 2026-12-05
 * for no "databases, servers" here and no people's faces, only the work
 * itself. Each tile is a Google Flow clip (svc-*, hands and screens), plus one
 * product-screen loop (chat), in `public/home/clips`.
 *
 * Titles and lines stay short: they sit above and below the front tile.
 */
/** Two-tone, like the other section headlines (`sentences.ts`). */
export const SPHERE_HEADING: ToneSentence = [
  { text: 'Everything you need' },
  { text: 'to', tone: 'dim' },
  { text: 'grow', mark: 'fill' },
  { text: 'online.' },
];

export const SPHERE_LEDE =
  'Websites, apps, payments, bookings and marketing, all from one team. Tap a tile to see how it helps.';

export interface SphereService {
  title: string;
  description: string;
  /** The clip's first frame, shown until the clip can play. */
  image: string;
  /** A short muted loop drawn into every copy of this tile. */
  clip: string;
}

const tile = (name: string) => ({
  image: `/home/clips/${name}.webp`,
  clip: `/home/clips/${name}.mp4`,
});

export const SPHERE_SERVICES: SphereService[] = [
  {
    title: 'Websites that sell',
    description: 'Fast sites that work on every phone.',
    ...tile('svc-responsive'),
  },
  {
    title: 'Your own app',
    description: 'Android and iPhone, with your name on it.',
    ...tile('svc-app'),
  },
  {
    title: 'Paid on the spot',
    description: 'eSewa, Khalti or Fonepay in one scan.',
    ...tile('svc-payment'),
  },
  {
    title: 'Orders while you work',
    description: 'A ping on your phone for each order.',
    ...tile('svc-owner'),
  },
  {
    title: 'Bookings, day and night',
    description: 'Customers pick a time and pay.',
    ...tile('svc-booking'),
  },
  {
    title: 'Your sales, any time',
    description: "Today's numbers on your phone.",
    ...tile('svc-dashboard'),
  },
  {
    title: 'Found on Google',
    description: 'Show up when people search for you.',
    ...tile('svc-seo'),
  },
  {
    title: 'Reach more people',
    description: 'Posts and ads that bring customers.',
    ...tile('svc-marketing'),
  },
  {
    title: 'Answers day and night',
    description: 'A chat helper on your site and WhatsApp.',
    ...tile('chat'),
  },
  {
    title: 'Design you see first',
    description: 'We sketch every screen with you.',
    ...tile('svc-sketch'),
  },
  {
    title: 'A look that fits you',
    description: 'Colours, logo and layout done right.',
    ...tile('svc-design'),
  },
  {
    title: 'Built properly',
    description: 'Clean code, tested before it goes live.',
    ...tile('svc-code'),
  },
  {
    title: 'A clear plan first',
    description: 'You know every step and the price.',
    ...tile('svc-planning'),
  },
];
