/**
 * Copy for the home page's "What we do" globe (`services-sphere.tsx`).
 *
 * Each tile is something a business gets from working with us, said as the
 * owner would feel it, not as a tech list: the founder asked on 2026-12-05
 * for no "databases, servers" here and no people's faces, only the work
 * itself. Each tile is a short loop of a product screen (rendered from CSS
 * scenes), or a no-face Flow clip, in `public/home/clips`.
 *
 * Titles and lines stay short: they sit above and below the front tile.
 */
export const SPHERE_HEADING = 'What your business gets from us.';

export const SPHERE_LEDE =
  'More orders, quicker payments and less paperwork. Drag the globe, or wait and it turns by itself.';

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
    description: 'Fast, clear sites that bring enquiries.',
    ...tile('website'),
  },
  {
    title: 'Your own app',
    description: 'Android and iPhone, with your name on it.',
    ...tile('app'),
  },
  {
    title: 'Paid on the spot',
    description: 'eSewa, Khalti or Fonepay in one scan.',
    ...tile('payment'),
  },
  {
    title: 'Sell online',
    description: 'Orders, stock and delivery in one place.',
    ...tile('shop'),
  },
  {
    title: 'Bookings, day and night',
    description: 'Customers pick a time and pay.',
    ...tile('bookings'),
  },
  {
    title: 'Your sales, any time',
    description: "Today's numbers on your phone.",
    ...tile('sales'),
  },
  {
    title: 'Found on Google',
    description: 'Show up when people search for you.',
    ...tile('seo'),
  },
  {
    title: 'Reach more people',
    description: 'Posts and ads that bring customers.',
    ...tile('marketing'),
  },
  {
    title: 'Answers day and night',
    description: 'A chat helper on your site and WhatsApp.',
    ...tile('chat'),
  },
  {
    title: 'Design you see first',
    description: 'Check every screen before we build.',
    ...tile('design'),
  },
  {
    title: 'Built by hand',
    description: 'Clean code, written for your business.',
    ...tile('typing'),
  },
  {
    title: 'Plan before code',
    description: 'We sketch every page with you first.',
    ...tile('wireframes'),
  },
];
