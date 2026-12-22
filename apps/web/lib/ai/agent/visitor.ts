/**
 * What the visitor really said, and where they were when they said it.
 *
 * Small models sometimes fill a missing phone number with one that looks
 * right. A made-up number sends the founders to a stranger, so contact
 * details are only accepted when they appear in the visitor's own messages.
 */

import { asciiDigits } from '@/lib/contact/phone';

import type { ChatTurn } from './run';

const MAX_TRANSCRIPT_CHARS = 3_000;

/** Every message the visitor wrote, as one text to search in. */
export function visitorWords(turns: ChatTurn[]): string {
  return turns
    .filter((t) => t.role === 'user' && typeof t.content === 'string')
    .map((t) => t.content)
    .join('\n');
}

/** Is this number, however it was spaced, somewhere in what they wrote? */
export function gavePhone(words: string, phone: string): boolean {
  const said = asciiDigits(words).replace(/[\s().-]/g, '');
  // Without the country code, which we add for them. The last 8 digits are
  // the whole of a Nepali landline and enough to tell two mobiles apart.
  return said.includes(phone.replace(/\D/g, '').slice(-8));
}

/** The chat as the founders should read it before they call back. */
export function chatTranscript(turns: ChatTurn[]): string {
  const text = turns
    .filter((t) => typeof t.content === 'string' && t.content.trim())
    .map(
      (t) => `${t.role === 'user' ? 'Visitor' : 'Mato'}: ${t.content.trim()}`,
    )
    .join('\n');
  return text.length > MAX_TRANSCRIPT_CHARS
    ? `…${text.slice(-MAX_TRANSCRIPT_CHARS)}`
    : text;
}

/**
 * The page the visitor is reading, when it is one worth knowing about. The
 * path comes from the browser and goes into the prompt, so anything that is
 * not a plain path to one of these pages is dropped.
 */
export function readingPage(path: unknown): string | null {
  return typeof path === 'string' &&
    /^\/(plans|(services|products|blog)\/[a-z0-9-]{1,80})$/.test(path)
    ? path
    : null;
}
