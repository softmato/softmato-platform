import type { ShowcaseConfig } from '../config';

export const productEngineering: ShowcaseConfig = {
  chip: 'Plan · Build · Launch · Improve',
  checks: [
    'Scope in writing',
    'A working link every week',
    'The code is yours',
  ],
  fit: {
    label: 'Where we help',
    title: 'Where we can start with you',
    lead: 'Wherever your idea is today, there is a sensible next step.',
    items: [
      {
        name: 'An idea on paper',
        fit: 'Not built yet',
        text: 'We write down what the first version must do, then build only that.',
      },
      {
        name: 'A half-built product',
        fit: 'Started, then stuck',
        text: 'We read what was built, tell you what is sound, and take it forward.',
      },
      {
        name: 'A demo that breaks',
        fit: 'Works for you, not for users',
        text: 'We make it hold up when real users and real money arrive.',
      },
      {
        name: 'A live product',
        fit: 'Needs a next step',
        text: 'We watch it, fix what users find and plan the next stage with you.',
      },
    ],
  },
  data: {
    label: 'What you see',
    title: 'Progress you can open',
    lead: 'You should never have to guess what you are paying for, so every week there is something real to try.',
    points: [
      'A working link you can open and try',
      'What was built since last week',
      'What is next, and what it depends on',
      'Anything that needs a decision from you',
    ],
  },
  steps: {
    title: 'From idea to launch, in four steps',
    lead: 'The same four steps for every product, so you always know what stage you are in.',
    items: [
      {
        title: 'Write it down',
        text: 'We agree the first version and put it on paper before we build.',
      },
      {
        title: 'Plan the base',
        text: 'The database and structure are hard to change later, so we get them right early.',
      },
      {
        title: 'Build and show',
        text: 'You get a working link every week, not only a status update.',
      },
      {
        title: 'Launch and stay',
        text: 'We watch it after launch, fix what users find and plan the next step.',
      },
    ],
  },
  impact: {
    lead: 'The three problems most ideas run into, turned round.',
    before: [
      'An idea nobody has written down',
      'A half-built product nobody understands',
      'You pay each month and cannot see what was built',
    ],
    after: [
      'A written scope for the first version',
      'A working link to try every week',
      'A stage invoice and the full source code',
    ],
  },
  trust: {
    title: 'The code is yours',
    text: 'You get the full source code and simple notes on how it is built.',
  },
  plansTitle: 'Choose how far you want us to go',
};
