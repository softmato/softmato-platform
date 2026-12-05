/**
 * Speaking slot dates and times the way a person in Kathmandu says them.
 *
 * Two rules, both learned from what this replaced:
 *
 * 1. **Say only what is true.** The old confirmation ended "A calendar
 *    invitation has been dispatched to your email" — unconditionally, and
 *    with no calendar invitation anywhere in the system. It said it even when
 *    the send had failed. Claims about email now follow the `clientNotified`
 *    flag the tool actually returns.
 *
 * 2. **Sound like the persona.** `system-prompt.ts` promises a colleague on
 *    Slack, then the reply arrived as "🎉 **Meeting Confirmed!**" over a
 *    bulleted field dump. Dates are spoken the way a person in Kathmandu
 *    says them — Bikram Sambat first, Gregorian in the bracket — not as the
 *    raw "2026-09-02 at 14:00 NPT" the store happens to hold.
 */

import { formatBsWithAd } from '@/lib/format/date';

/**
 * A stored `YYYY-MM-DD` as a `Date` fixed at midday Nepal time.
 *
 * Midday, not midnight: `nepali-date-converter` reads the *local* fields of
 * the Date it is given, so a slot pinned to 00:00 UTC lands on the previous
 * BS day for any server running west of UTC. Noon NPT is safely inside the
 * day whatever timezone the process happens to boot in.
 */
function atNptMidday(date: string): Date | null {
  const parsed = new Date(`${date}T06:15:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * `2026-09-02` + `14:00 NPT` -> `Wed 17 Bhadra 2082 (2 Sep 2026), 2:00 pm`.
 *
 * BS primary, AD secondary — the house convention from docs/DESIGN.md §5, and
 * right here for the same reason it is right on an invoice: a Kathmandu
 * client reads Bikram Sambat, an international client reads the Gregorian
 * date in the bracket. A meeting time is precision, so it takes the
 * both-calendars form rather than BS alone.
 */
export function speakSlot(date: string, time: string): string {
  const parsed = atNptMidday(date);
  if (!parsed) return `${date} at ${time}`;

  const weekday = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    timeZone: 'Asia/Kathmandu',
  }).format(parsed);

  return `${weekday} ${formatBsWithAd(parsed)}, ${speakTime(time)}`;
}

/** `14:00 NPT` → `2:00 pm`. */
export function speakTime(time: string): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(time.trim());
  if (!match) return time;

  const hour = Number(match[1]);
  const minute = match[2] as string;
  const meridiem = hour >= 12 ? 'pm' : 'am';
  const display = hour % 12 === 0 ? 12 : hour % 12;

  return `${display}:${minute} ${meridiem}`;
}
