import type { ServicePlans } from './service-plan-types';

/**
 * Draft plans for payments, design, SEO and care. No prices: the founder has
 * set none. Each line comes from what that service's page already says it
 * delivers.
 */
const NOTE =
  'Priced on a written scope. Tell us what you need and we will send a quote.';

export const paymentPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Single',
      tagline: 'For one gateway, when you are starting with online payments.',
      features: [
        'eSewa or Khalti with the full payment flow',
        'Payments checked before an order counts',
        'Receipts for every payment',
      ],
    },
    {
      name: 'Multiple',
      tagline: 'For several gateways, when customers pay in different ways.',
      features: [
        'eSewa and Khalti together',
        'Fonepay and bank QR',
        'A simple approval queue for manual payments',
      ],
    },
    {
      name: 'Matched',
      tagline: 'For payments that must match your books.',
      features: [
        'Reports that compare provider statements with your records',
        'Any mismatch shown clearly',
        'Refunds that are correct in your books, not only in the wallet',
      ],
    },
  ],
};

export const uiUxPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Wireframes',
      tagline: 'For working out what the product should do.',
      features: [
        'User flows',
        'Wireframes of every main screen',
        'A walkthrough of the thinking',
      ],
    },
    {
      name: 'Screens',
      tagline: 'For seeing exactly how it will look.',
      features: [
        'Final screen designs in your brand colours',
        'Phone and desktop layouts',
        'A walkthrough of each decision',
      ],
    },
    {
      name: 'Design system',
      tagline: 'For a product that will keep adding screens.',
      features: [
        'A small design system',
        'Parts that can be reused',
        'Notes so a developer can build it faithfully',
      ],
    },
  ],
};

export const seoPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Basic',
      tagline: 'For a site never set up for search.',
      features: [
        'Proper titles and descriptions',
        'A sitemap',
        'A clear list of what we changed, and why',
      ],
    },
    {
      name: 'Complete',
      tagline: 'For a site that wants to be found for what it sells.',
      features: [
        'Structured data for your business',
        'Redirects, so old links keep working',
        'Checks on how the site loads',
      ],
    },
    {
      name: 'Ongoing',
      tagline: 'For a business that wants search looked after.',
      features: [
        'A regular check of what is working',
        'Changes made as search changes',
        'A plain-words report of what we did',
      ],
    },
  ],
};

export const maintenancePlans: ServicePlans = {
  note: 'Offered only for software Softmato built. Priced on a written scope.',
  tiers: [
    {
      name: 'Hosting',
      tagline: 'For software that just needs to stay online.',
      features: [
        'Hosting set up in your name',
        'Your domain connected',
        'SSL kept valid',
      ],
    },
    {
      name: 'Care',
      tagline: 'For software you rely on every day.',
      features: [
        'Regular updates and security patches',
        'Backups that have been tested',
        'Problems fixed because we know where to look',
      ],
    },
    {
      name: 'Improve',
      tagline: 'For software that changes with your business.',
      features: [
        'Small fixes and changes planned in, not left in a queue',
        'A regular check-in on what to change next',
      ],
    },
  ],
};
