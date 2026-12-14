import type { ShowcaseConfig } from '../config';

export const uiUxDesign: ShowcaseConfig = {
  chip: 'Flows · Wireframes · Screens · Design system',
  checks: [
    'In your brand colours',
    'Every decision explained',
    'Ready for a developer',
  ],
  fit: {
    label: 'When it helps',
    title: 'Good design saves money later',
    lead: 'It is cheaper to change a drawing than to change finished software.',
    items: [
      {
        name: 'New products',
        fit: 'Before you build',
        text: 'Know what to build before paying to build it.',
      },
      {
        name: 'Apps that confuse',
        fit: 'People get lost',
        text: 'We find where people stop and redraw those screens.',
      },
      {
        name: 'Sites that feel old',
        fit: 'Needs a fresh look',
        text: 'A cleaner layout in your brand colours.',
      },
      {
        name: 'Growing products',
        fit: 'Many screens, one look',
        text: 'A small design system, so new screens match the old.',
      },
    ],
  },
  data: {
    label: 'The craft',
    title: 'What you receive',
    lead: 'A design should leave nothing for a developer to guess.',
    points: [
      'User flows: how a person gets from start to finish',
      'Wireframes: the layout of each screen',
      'Final screens in your brand colours',
      'Reusable parts, so every screen matches',
      'A walkthrough of the thinking behind each decision',
    ],
  },
  steps: {
    title: 'From question to design, in four steps',
    lead: 'Four steps for every design, so you see it take shape.',
    items: [
      {
        title: 'Understand the people',
        text: 'We learn who uses it and what they are trying to do.',
      },
      {
        title: 'Draw the flow',
        text: 'Flows and wireframes show how it works before it looks nice.',
      },
      {
        title: 'Design the screens',
        text: 'Final screens in your brand colours.',
      },
      {
        title: 'Hand over',
        text: 'A walkthrough and the files a developer needs.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most products have, turned round.',
    before: [
      'Screens nobody can find their way through',
      'Every page looks a little different',
      'A developer guessing what was meant',
    ],
    after: [
      'Clear steps from start to finish',
      'One look across every screen',
      'Files a developer can build from',
    ],
  },
  trust: {
    title: 'Ready to build',
    text: 'Files a developer can build from, or we build it for you.',
  },
  plansTitle: 'Choose how far the design goes',
};
