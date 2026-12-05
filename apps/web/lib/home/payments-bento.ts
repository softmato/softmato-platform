import type { ProviderId } from '@softmato/payment-core';

import type { ToneSentence } from './tone';

/**
 * Copy for the payments & integrations bento.
 *
 * Placeholder copy, written to become CMS fields like the rest of `lib/home/`.
 * What it may say is bounded the usual way (see `statements.ts`): the three
 * wallets, the receipt, the ledger entry and the signed webhook are all things
 * `payment-core` does today; the integrations card names services the founder
 * has said we connect products to. No counts, no clients, no prices.
 */

// Plain words for what the section shows: customers pay with the wallets
// they already use (eSewa, Khalti, Fonepay), inside the client's product.
export const INTEGRATIONS_HEADING: ToneSentence = [
  { text: 'Get' },
  { text: 'paid', mark: 'fill' },
  { text: 'the way Nepal', tone: 'dim' },
  { text: 'already pays.' },
];

export const BENTO_COPY = {
  wallets: {
    name: 'Take payments with eSewa, Khalti and Fonepay',
    description:
      'Your customers pay inside your website or app. No extra steps and no separate payment page.',
    cta: 'Talk to us about payments',
    href: '/contact',
  },
  flow: {
    name: 'Added to what you already have',
    description:
      'We add the payment step to your current website, app or software. You do not need to start again.',
    cta: 'Read the developer docs',
    href: '/developers',
  },
  activity: {
    name: 'Know the moment someone pays',
    description:
      'Your system gets a message for every payment and every refund, right away.',
  },
  integrations: {
    name: 'AI and the apps you use every day',
    description:
      'ChatGPT, Claude, Gemini, WhatsApp, Notion and more, connected to your product.',
    cta: 'Start a project',
    href: '/contact',
  },
} as const;

/*
 * The live feed. Amounts here are the drawn screen's own data, like the figure
 * on a drawn invoice — not a claim about volume. Event names are the real ones
 * the webhook sends. Every row happens inside the client's own product — the
 * card sells the integration, not Softmato's back office.
 */
export type ActivityItem =
  | { kind: 'payment'; wallet: ProviderId; amount: string; where: string }
  | {
      kind: 'order' | 'notify' | 'webhook' | 'refund';
      title: string;
      detail: string;
    };

export const ACTIVITY: ActivityItem[] = [
  {
    kind: 'payment',
    wallet: 'esewa',
    amount: 'NPR 2,400',
    where: 'Paid on your website',
  },
  {
    kind: 'webhook',
    title: 'Webhook delivered',
    detail: 'payment.success · 200',
  },
  { kind: 'order', title: 'Order marked paid', detail: 'In your admin' },
  {
    kind: 'payment',
    wallet: 'khalti',
    amount: 'NPR 850',
    where: 'Paid in your app',
  },
  {
    kind: 'notify',
    title: 'Customer notified',
    detail: 'Confirmation in your app',
  },
  {
    kind: 'payment',
    wallet: 'fonepay',
    amount: 'NPR 12,000',
    where: 'Paid in your software',
  },
  {
    kind: 'refund',
    title: 'Refund sent back',
    detail: 'payment.refunded · 200',
  },
];
