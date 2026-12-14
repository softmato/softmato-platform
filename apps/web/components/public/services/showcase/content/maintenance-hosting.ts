import type { ShowcaseConfig } from '../config';

export const maintenanceHosting: ShowcaseConfig = {
  chip: 'Hosting · Updates · Backups · Fixes',
  checks: ['Set up in your name', 'Backups tested', 'Only software we built'],
  fit: {
    label: 'What we look after',
    title: 'Software that stays up and stays safe',
    lead: 'Software that is not looked after slowly stops working. We keep it in shape.',
    items: [
      {
        name: 'Hosting',
        fit: 'A home that stays online',
        text: 'Hosting, domain and SSL set up in your name.',
      },
      {
        name: 'Updates',
        fit: 'Kept current',
        text: 'Regular updates and security patches.',
      },
      {
        name: 'Backups',
        fit: 'Tested, not just taken',
        text: 'We check that a backup can be restored.',
      },
      {
        name: 'Small fixes',
        fit: 'Planned in',
        text: 'Changes planned in, not left in a queue.',
      },
    ],
  },
  data: {
    label: 'What we check',
    title: 'What we look at on a regular rhythm',
    lead: 'The same checks, in the same order, so nothing is skipped.',
    points: [
      'Is it online and loading well',
      'Are updates and patches applied',
      'Did the backup run, and can it be restored',
      'What was fixed or changed',
    ],
  },
  steps: {
    title: 'How we look after it, in four steps',
    lead: 'Four steps we repeat, so nothing slips.',
    items: [
      {
        title: 'Set up in your name',
        text: 'Hosting, domain and SSL belong to you, not to us.',
      },
      {
        title: 'Update and patch',
        text: 'Regular updates and security patches, on a plan.',
      },
      {
        title: 'Back up and test',
        text: 'We take backups and check that they can be restored.',
      },
      {
        title: 'Fix and report',
        text: 'Small fixes are made, and you see what was done.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most software has, turned round.',
    before: [
      'Updates nobody has time for',
      'A backup nobody has tried to restore',
      'Small fixes waiting in a queue',
    ],
    after: [
      'Updates and patches on a regular rhythm',
      'Backups that have been tested',
      'Small fixes planned in',
    ],
  },
  trust: {
    title: 'Software we built',
    text: 'We only look after software we built, because we know how it is put together.',
  },
  plansTitle: 'Choose how much care you need',
};
