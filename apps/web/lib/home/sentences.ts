import type { ToneSentence } from './tone';

/**
 * The two-tone headlines, one per section.
 *
 * Kept together rather than beside each component so the page's voice can be
 * read in one screen — six headlines written six days apart drift, and the
 * drift is only visible when they are next to each other.
 *
 * Every one paraphrases copy that is already in the CMS and editable by a
 * founder (`packages/db/seed/marketing/`). None states a fact that would need
 * checking: no headcount, no founding year, no customer counts, no prices.
 * That constraint is why this file is short.
 *
 * On the alternation itself: the dim words are the connective tissue — "that",
 * "for", "the", "we" — and the full-contrast words are the ones that carry the
 * sentence. Read the full-tone words alone and the headline should still say
 * something. That is the test; it is not decoration applied to every other
 * word.
 */

/**
 * The opening statement, under the hero.
 *
 * An earlier draft read "We build software we would be willing to run
 * ourselves — and then we run it." Two things were wrong with it. "Willing to"
 * is a hedge, and a hedge in the largest type on the page is the one word the
 * reader remembers. And "we build software", unqualified, is a claim to build
 * anything, which is a promise nobody should make in a headline. This one
 * claims a duration instead of a capability: we are still here afterwards.
 */
export const STATEMENT: ToneSentence = [
  { text: 'We build it,' },
  { text: 'and we', tone: 'dim' },
  { text: 'stay', mark: 'fill' },
  { text: 'after it goes live.' },
];

/**
 * The close, over the wall of tiles. The founder's line, 2026-12-05: every
 * project we take on should earn the client respect in their own market.
 */
export const TRUSTED_HEADING: ToneSentence = [
  { text: 'Every project we build' },
  { text: 'should help you', tone: 'dim' },
  { text: 'stand out in your market.' },
];
