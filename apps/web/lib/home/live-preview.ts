/**
 * Copy for the home page's live-preview chapter (`preview-section.tsx`).
 *
 * The founder's words, 2026-09-26: the client portal has everything, with a
 * built-in browser view of the site in progress at `project-name.softmato.com`,
 * and the public site should make a point of it. That is the portal's project
 * page as built (`components/portal/browser-frame.tsx`), so nothing here
 * promises more than a client sees on sign-in.
 *
 * `your-project` is the drawing's own placeholder, not a client.
 */
import type { ToneSentence } from './tone';

export const PREVIEW_HEADING: ToneSentence = [
  { text: 'Watch your site' },
  { text: 'take shape,', tone: 'dim' },
  { text: 'live.', mark: 'fill' },
];

export const PREVIEW_LEDE =
  'Every project gets its own address on softmato.com and a place in your client portal. Open it whenever you like — on a laptop, a tablet or your phone — and see the latest build, not a screenshot of it.';

/**
 * The badge under the lede. The founder first asked for "the only company in
 * Nepal with live project tracking", then (2026-12-06) for something that
 * says the same without sounding arrogant.
 */
export const PREVIEW_BADGE =
  'Follow your project live, from first draft to launch';

export const PREVIEW_HOST = 'your-project.softmato.com';

export const PORTAL_HOST = 'client.softmato.com';

export const PREVIEW_POINTS = [
  {
    key: 'preview',
    title: 'Your own preview link',
    body: 'See the site while we build it, at your-project.softmato.com.',
  },
  {
    key: 'devices',
    title: 'Phone, tablet, laptop',
    body: 'Check how it looks on each screen size, or open it full screen.',
  },
  {
    key: 'stages',
    title: 'Know where things stand',
    body: 'What is done, what comes next, and what we need from you.',
  },
  {
    key: 'thread',
    title: 'Files, messages, bills',
    body: 'Talk to the engineer and keep every document in one place.',
  },
] as const;
