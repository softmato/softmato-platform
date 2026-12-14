import type { ShowcaseConfig } from '../config';

export const seo: ShowcaseConfig = {
  chip: 'Titles · Sitemap · Structured data · Redirects',
  checks: [
    'No promised rankings',
    'Every change listed',
    'Plain-words reports',
  ],
  fit: {
    label: 'What we fix',
    title: 'Help people find you on search',
    lead: 'Most sites miss the same few basics. We start there.',
    items: [
      {
        name: 'Titles and descriptions',
        fit: 'What people read in search',
        text: 'A clear title and description for every page.',
      },
      {
        name: 'Sitemap',
        fit: 'A map for search engines',
        text: 'So search engines can find every page.',
      },
      {
        name: 'Structured data',
        fit: 'Facts about your business',
        text: 'Your name, address, hours and services, in a form search engines understand.',
      },
      {
        name: 'Redirects',
        fit: 'Old links keep working',
        text: 'When pages move, visitors and search engines follow.',
      },
    ],
  },
  data: {
    label: 'The data',
    title: 'Numbers you can read',
    lead: 'Nobody can promise a position on search, so we show you the real numbers and what we did.',
    points: [
      'What we changed, and why',
      'How many people found you through search',
      'Which pages they landed on',
      'What we will do next',
    ],
  },
  steps: {
    title: 'From first check to report, in four steps',
    lead: 'Four steps for every site, so you know what we did and why.',
    items: [
      {
        title: 'Check the site',
        text: 'We look at titles, links and what search engines can see.',
      },
      {
        title: 'Make a plan',
        text: 'We list what to fix first, and why.',
      },
      {
        title: 'Fix and set up',
        text: 'Titles, sitemap, structured data and redirects.',
      },
      {
        title: 'Report and adjust',
        text: 'We show what changed and what to do next.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most sites have, turned round.',
    before: [
      'Pages with no title or description',
      'Old links that lead nowhere',
      'No idea who finds you through search',
    ],
    after: [
      'Every page with a clear title',
      'Redirects so old links keep working',
      'A report of who found you',
    ],
  },
  trust: {
    title: 'Honest numbers',
    text: 'We never promise a position. We show you the real numbers.',
  },
  plansTitle: 'Choose how much we look after',
};
