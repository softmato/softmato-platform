import type { ShowcaseConfig } from '../config';

/** The public R2 bucket. A new film goes here under a new name: it is cached for a year. */
const FILMS =
  'https://pub-3d01d4bb7da543bc8632b3193a3c7321.r2.dev/company/videos/work';

export const socialMediaMarketing: ShowcaseConfig = {
  chip: 'Facebook · Instagram · TikTok · LinkedIn',
  checks: ['Registered in Nepal', 'Scope in writing', 'Honest numbers'],
  fit: {
    label: 'Where to be',
    title: 'Be where your customers are',
    lead: 'We do not post everywhere. We pick the platforms that fit your business and start with one or two, done well.',
    items: [
      {
        name: 'Facebook',
        fit: 'Local customers and groups',
        text: 'Good for shops, schools, clinics and services that people in your area look up before they call.',
      },
      {
        name: 'Instagram',
        fit: 'Photos and short content',
        text: 'Good for food, fashion, travel, beauty and anything people like to look at.',
      },
      {
        name: 'TikTok',
        fit: 'Quick, short content',
        text: 'Good for reaching new people with short, creative content.',
      },
      {
        name: 'LinkedIn',
        fit: 'Business to business',
        text: 'Good for services, hiring, and companies that sell to other companies.',
      },
    ],
  },
  data: {
    label: 'The data',
    title: 'Numbers you can read',
    lead: 'Posting is the easy part. Knowing what it did is the work, so every month you get a report that says it in plain words.',
    points: [
      'Reach: how many people saw your posts',
      'Engagement: who liked, commented, shared and saved',
      'Messages: who wrote to you from a post or, when we run ads, from an ad',
      'Cost per message, when we run your ads: what each enquiry cost, and whether it is falling',
      'What we will do differently next month, and why',
    ],
  },
  steps: {
    title: 'One month, in four steps',
    lead: 'The same four steps every month, so you always know where we are and what comes next.',
    items: [
      {
        title: 'Look at your page',
        text: 'We check your photos, name, contact buttons and what people see first.',
      },
      {
        title: 'Plan the month',
        text: 'We agree the topics, the days and the ads before anything goes out.',
      },
      {
        title: 'Post and run the ads',
        text: 'We publish, answer comments and run your ads on Facebook and Instagram.',
      },
      {
        title: 'Report and adjust',
        text: 'Each month we show what worked and change what did not.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most pages have, turned round.',
    before: [
      'A page that goes quiet for weeks',
      'Comments and messages wait for days',
      'Ad money spent, and nobody knows what it brought',
    ],
    after: [
      'A plan for the month, posted on the day',
      'Comments and messages answered',
      'A monthly report in plain words',
    ],
  },
  work: {
    title: 'Ads we have made',
    lead: 'One for our own company, one for our app HostelPalika, and one for a hostel in Kathmandu. Tap a video to play it with sound.',
    films: [
      {
        name: 'Softmato',
        kind: 'Company ad',
        length: '0:41',
        src: `${FILMS}/softmato-ad-092a94a6.mp4`,
        poster: '/services/work/softmato-ad.webp',
      },
      {
        name: 'HostelPalika',
        kind: 'App ad',
        length: '0:51',
        src: `${FILMS}/hostelpalika-ad-419fa3cc.mp4`,
        poster: '/services/work/hostelpalika-ad.webp',
      },
      {
        name: "Eakata Girls' Hostel",
        kind: 'Hostel ad',
        length: '0:56',
        src: `${FILMS}/eakata-girls-hostel-a4e5866d.mp4`,
        poster: '/services/work/eakata-girls-hostel.webp',
      },
    ],
  },
  trust: {
    title: 'Honest numbers',
    text: 'We never promise a position or a follower count. We show you the real numbers.',
  },
  plansTitle: 'Choose the plan that fits your business',
};
