import type { ShowcaseConfig } from '../config';

export const mobileApps: ShowcaseConfig = {
  chip: 'Android · iPhone · Admin panel',
  checks: [
    'One app, both phones',
    'On the Play Store and App Store',
    'The code is yours',
  ],
  fit: {
    label: 'What it is for',
    title: 'An app people keep on their phone',
    lead: 'We build for the way your customers and your team already use their phones.',
    items: [
      {
        name: 'Orders and bookings',
        fit: 'Customers act from the phone',
        text: 'People order, book or pay without calling you.',
      },
      {
        name: 'Staff apps',
        fit: 'Your team in the field',
        text: 'Take the work off paper and out of group chats.',
      },
      {
        name: 'Member and school apps',
        fit: 'Stay close to your people',
        text: 'Notices, fees and updates in one place.',
      },
      {
        name: 'A new product',
        fit: 'Start as an app',
        text: 'Begin on the phone and grow from there.',
      },
    ],
  },
  data: {
    label: 'Behind the app',
    title: 'What sits behind the screen',
    lead: 'An app is only the screen. The server and the admin panel behind it are what let you run it.',
    points: [
      'A server that stores and sends the data',
      'An admin panel for your team',
      'Login and accounts that work',
      'Data that syncs, even after time offline',
      'Notifications that reach the phone',
    ],
  },
  steps: {
    title: 'From idea to the store, in four steps',
    lead: 'Four steps for every app, so you always know where it stands.',
    items: [
      {
        title: 'Plan the screens',
        text: 'We draw every screen and agree what the app does.',
      },
      {
        title: 'Build app and server',
        text: 'App, server and admin panel are built together, so they fit.',
      },
      {
        title: 'Test on real phones',
        text: 'You try it on your own phone before anyone else does.',
      },
      {
        title: 'Publish to the stores',
        text: 'We prepare the listing and submit it to the Play Store and App Store.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most businesses have, turned round.',
    before: [
      'Customers have to call or message you',
      'Work tracked on paper and in chats',
      'No way to reach people on their phone',
    ],
    after: [
      'They order, book or pay in the app',
      'Your team uses one admin panel',
      'Notifications reach every phone',
    ],
  },
  trust: {
    title: 'The code is yours',
    text: 'You get the full source code, the server and the admin panel.',
  },
  plansTitle: 'Choose the app that fits',
};
