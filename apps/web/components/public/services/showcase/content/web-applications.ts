import type { ShowcaseConfig } from '../config';

export const webApplications: ShowcaseConfig = {
  chip: 'Tools · Portals · Admin panels · Reports',
  checks: [
    'Roles set up properly',
    'Works on every screen',
    'Source code handed over',
  ],
  fit: {
    label: 'What it is for',
    title: 'Software made around your work',
    lead: 'If your work runs on spreadsheets and chat messages, a web application can take its place.',
    items: [
      {
        name: 'Internal tools',
        fit: 'For your team',
        text: 'Replace the sheets and messages your daily work runs on.',
      },
      {
        name: 'Customer portals',
        fit: 'For your customers',
        text: 'Let customers see their orders, bills and documents without calling you.',
      },
      {
        name: 'Admin panels',
        fit: 'For the back office',
        text: 'Edit, approve and manage things from one screen.',
      },
      {
        name: 'Reports',
        fit: 'For decisions',
        text: 'See what is happening in your business without building it by hand each month.',
      },
    ],
  },
  data: {
    label: 'The screens',
    title: 'What your team will see',
    lead: 'A good web application looks calm. What you need is in front of you and the rest is one click away.',
    points: [
      'A summary of what needs attention today',
      'Lists you can search and filter',
      'Forms that check what is typed before saving',
      'Roles, so each person sees only their own part',
      'Reports you can download',
    ],
  },
  steps: {
    title: 'From first call to handover, in four steps',
    lead: 'Four steps for every tool, so you always know where it stands.',
    items: [
      {
        title: 'Understand your work',
        text: 'We learn how your team does it today and where it slows down.',
      },
      {
        title: 'Design the screens',
        text: 'You see every screen and agree it before it is built.',
      },
      {
        title: 'Build and test',
        text: 'We build in small parts and you try each one.',
      },
      {
        title: 'Launch and hand over',
        text: 'It goes live with a handover document that does not depend on us.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most teams have, turned round.',
    before: [
      'Work in spreadsheets and chat messages',
      'Everyone can see everything, or nothing',
      'Reports made by hand each month',
    ],
    after: [
      'One place where the work happens',
      'Roles so each person sees their part',
      'Reports ready when you open them',
    ],
  },
  trust: {
    title: 'Source code handed over',
    text: 'You get the source code and a handover document that does not depend on us.',
  },
  plansTitle: 'Choose the size of tool you need',
};
