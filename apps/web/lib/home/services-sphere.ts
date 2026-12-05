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
  image: string;
}

export const SPHERE_SERVICES: SphereService[] = [
  {
    title: 'Website development',
    description:
      'Company websites, online shops and web apps. Fast, safe and easy to update.',
    image: '/home/sphere/website-development.webp',
  },
  {
    title: 'App development',
    description:
      'Android and iPhone apps from one codebase, with the server and admin panel behind them.',
    image: '/home/sphere/app-development.webp',
  },
  {
    title: 'Website design',
    description:
      'Clean pages that look right on phone and laptop. You see the design before we build it.',
    image: '/home/sphere/website-design.webp',
  },
  {
    title: 'App design',
    description:
      'Screens that are easy to use. We check the flow with you before any code is written.',
    image: '/home/sphere/app-design.webp',
  },
  {
    title: 'SEO',
    description:
      'We set up your site so Google can read it, so people find you when they search.',
    image: '/home/sphere/seo.webp',
  },
  {
    title: 'Digital marketing',
    description:
      'Social media, ads and email that bring customers, with a simple report every month.',
    image: '/home/sphere/digital-marketing.webp',
  },
  {
    title: 'Custom software',
    description:
      'Billing, stock, booking or school systems, made for the way your business works.',
    image: '/home/sphere/custom-software.webp',
  },
  {
    title: 'Hosting and care',
    description:
      'We host it, renew the domain, take backups and fix problems after launch.',
    image: '/home/sphere/hosting-care.webp',
  },
];
