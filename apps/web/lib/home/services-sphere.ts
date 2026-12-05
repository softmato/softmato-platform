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

/*
 * Titles and lines are kept short on purpose (founder, 2026-12-05): the globe
 * sets them large beside the front tile, like React Bits' own demo, so a
 * long sentence crowds it. The services page has the full story.
 */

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
    title: 'Websites',
    description: 'Fast sites, easy to update.',
    image: photo('dev-typing'),
    clip: clip('typing'),
  },
  {
    title: 'Mobile apps',
    description: 'Android and iPhone, one build.',
    image: photo('app-testing'),
  },
  {
    title: 'Web design',
    description: 'See the design first.',
    image: photo('wireframes'),
    clip: clip('wireframes'),
  },
  {
    title: 'App design',
    description: 'Screens people get at once.',
    image: photo('tablet-design'),
  },
  {
    title: 'SEO',
    description: 'Be found on Google.',
    image: photo('seo-laptop'),
  },
  {
    title: 'Marketing',
    description: 'Social, ads and email.',
    image: photo('social-shoot'),
  },
  {
    title: 'Online shops',
    description: 'Sell with eSewa and Khalti.',
    image: photo('parcel'),
  },
  {
    title: 'Custom software',
    description: 'Billing, stock, bookings.',
    image: photo('billing-tablet'),
  },
  {
    title: 'Dashboards',
    description: 'Your numbers on one screen.',
    image: photo('analytics-laptop'),
  },
  {
    title: 'AI chat',
    description: 'Answers customers day and night.',
    image: photo('chat-assistant'),
  },
  {
    title: 'Databases',
    description: 'Safe, backed up, quick.',
    image: photo('storage-array'),
  },
  {
    title: 'Hosting',
    description: 'We keep it running.',
    image: photo('server-cables'),
    clip: clip('servers'),
  },
];
