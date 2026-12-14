import type { ServicePlans } from './service-plan-types';

/**
 * Draft plans for the build services. No prices: the founder has set none, and
 * scope decides the figure (see `tiers.ts`). Each line comes from what that
 * service's page already says it delivers.
 */
const NOTE =
  'Every project is priced on a written scope. Tell us what it has to do and we will send a quote.';

export const productEngineeringPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Build',
      tagline: 'For an idea that needs its first working version.',
      features: [
        'A written scope for the first stage',
        'The database and structure planned first',
        'A working link to try every week',
        'The full source code',
      ],
    },
    {
      name: 'Launch',
      tagline: 'For a product ready to meet real users.',
      features: [
        'Payments connected, if you need them',
        'An invoice at the end of each stage',
        'Simple notes on how it is built',
        'Launch online, with us watching it',
      ],
    },
    {
      name: 'Grow',
      tagline: 'For a live product that keeps improving.',
      features: [
        'We stay after launch and fix what users find',
        'The next stage planned with you',
        'A handover another team could take over',
      ],
    },
  ],
};

export const webApplicationPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Tool',
      tagline: 'For one job: a tool, a portal or a report.',
      features: [
        'One tool made for your business',
        'Screens for phones, tablets and computers',
        'Roles and permissions set up from the start',
        'The source code',
      ],
    },
    {
      name: 'Team',
      tagline: 'For a whole team that works in it every day.',
      features: [
        'Admin panel to run it from a desk',
        'Reports and exports',
        'Connects with the tools you already use',
        'An activity log',
      ],
    },
    {
      name: 'Company',
      tagline: 'For a company with rules and approvals of its own.',
      features: [
        'Your own business rules built in',
        'Several roles and approval steps',
        'A handover document that does not depend on us',
      ],
    },
  ],
};

export const mobileAppPlans: ServicePlans = {
  note: NOTE,
  tiers: [
    {
      name: 'Static',
      tagline: 'For an app that stays as it is.',
      features: [
        'One app for iPhone and Android',
        'Your screens, readable offline',
        'Store listing, icons and screenshots',
        'Submitted to the App Store and Play Store',
      ],
    },
    {
      name: 'Advanced',
      tagline: 'For an app your team updates itself.',
      features: [
        'Sign-in, profiles and permissions',
        'Data that syncs, even after time offline',
        'Push notifications and deep links',
        'Admin panel to run the app from a desk',
      ],
    },
    {
      name: 'Custom',
      tagline: 'For an app built around how your business works.',
      features: [
        'Online payments, invoices and receipts',
        'Your own business rules',
        'Reports, exports and an activity log',
      ],
    },
  ],
};
