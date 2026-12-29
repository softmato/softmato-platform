import type { ServicePlans } from './service-plan-types';

/**
 * The tiers and their prices are the founder's, from the handwritten plan
 * sheet given on 2026-12-14 (it replaced the Basic / Standard / Premium sheet
 * of 2026-12-11). The video and photo counts are from the newer sheet of
 * 2026-12-29, which gave no prices. Prices are "starting from", per month, in rupees.
 */
export const socialMediaPlans: ServicePlans = {
  note: 'These are starting prices, per month. Tell us about your business and we will confirm the exact quote.',
  tiers: [
    {
      name: 'Go',
      price: 20000,
      tagline: 'For startups and small businesses.',
      features: [
        'Page set-up and optimisation',
        '8 to 10 engaging posts a month',
        'Content design',
        'Hashtag research',
        '2 real videos and 2 AI videos',
        '4 photos',
        'Audience engagement',
        'Ad management on Facebook and Instagram',
        'Monthly performance report',
      ],
    },
    {
      name: 'Pro',
      price: 30000,
      tagline: 'For growing businesses.',
      features: [
        '10 to 16 engaging posts a month',
        '3 real videos and 3 AI videos',
        'Target audience growth',
        '6 photos',
        'Detailed monthly report',
      ],
    },
    {
      name: 'Max',
      price: 45000,
      tagline: 'For brands that want to scale.',
      features: [
        '16 to 20 engaging posts a month',
        'Advanced ad campaigns',
        'Lead generation campaigns',
        'Weekly reports and a strategy call',
        '4 real videos and 4 AI videos',
        '10 graphic photos',
        'Extra short, fresh videos when you need more, charged per video',
      ],
    },
  ],
};
