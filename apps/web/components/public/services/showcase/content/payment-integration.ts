import type { ShowcaseConfig } from '../config';

export const paymentIntegration: ShowcaseConfig = {
  chip: 'eSewa · Khalti · Fonepay · Bank QR',
  checks: [
    'Confirmed with the gateway',
    'Refunds right in your books',
    'Mismatches shown, not hidden',
  ],
  fit: {
    label: 'Ways to pay',
    title: 'Let customers pay the way they already do',
    lead: 'We connect the payment methods your customers use, and test each one before it goes live.',
    items: [
      {
        name: 'eSewa',
        fit: 'Wallet payments',
        text: 'Customers pay from their eSewa wallet, with the full payment flow.',
      },
      {
        name: 'Khalti',
        fit: 'Wallet payments',
        text: 'Customers pay from their Khalti wallet, with the full payment flow.',
      },
      {
        name: 'Fonepay',
        fit: 'QR payments',
        text: 'Customers scan the code and pay from their bank app.',
      },
      {
        name: 'Bank QR and manual',
        fit: 'Pay, then send proof',
        text: 'Manual payments wait in a simple approval queue.',
      },
    ],
  },
  data: {
    label: 'The books',
    title: 'Payments that match your records',
    lead: 'Taking the payment is half the work. The other half is knowing the money in your account matches what your system says.',
    points: [
      'Every payment, with its status',
      'Provider statements compared with your records',
      'Any mismatch shown, with the payment behind it',
      'Refunds recorded in your books, not only in the wallet',
    ],
  },
  steps: {
    title: 'From first payment to clean books, in four steps',
    lead: 'Four steps for every integration, so nothing is left to chance.',
    items: [
      {
        title: 'Choose the ways to pay',
        text: 'We agree which gateways your customers use.',
      },
      {
        title: 'Connect and test',
        text: 'Each payment flow is built and tested before it goes live.',
      },
      {
        title: 'Confirm every payment',
        text: 'A payment counts only after the gateway confirms it.',
      },
      {
        title: 'Check the books',
        text: 'Reports show what matches and what does not.',
      },
    ],
  },
  impact: {
    lead: 'The same three problems most shops have, turned round.',
    before: [
      'Payments checked by hand against statements',
      'A refund made in the wallet but not in the books',
      'An order marked paid by mistake',
    ],
    after: [
      'Statements compared with your records for you',
      'Refunds correct in the wallet and the books',
      'An order is paid only when the gateway says so',
    ],
  },
  trust: {
    title: 'Mismatches are shown',
    text: 'If a provider and your records disagree, the report says so.',
  },
  plansTitle: 'Choose how many ways to get paid',
};
