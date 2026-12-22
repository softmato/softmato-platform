/**
 * Where the assistant's bookings, quote requests and messages are kept.
 *
 * Everything goes into `contact_submissions`, the same table the contact form
 * writes, so a chat enquiry shows up in /admin/enquiries next to the others
 * and survives a deploy. The in-memory `leads-store` used to be the only
 * record, and it emptied on every cold start.
 *
 * Bookings are rows whose subject starts with `BOOKING_PREFIX`; that subject
 * is also how a slot is known to be taken, so two visitors cannot book the
 * same time even on different server instances.
 *
 * The store is an interface so tests can run the tools without a database.
 */

import { and, desc, eq, gte, like, sql } from 'drizzle-orm';

import { normaliseTime } from '../slots';
import {
  recordBooking,
  recordLead,
  recordSupportRequest,
} from '../leads-store';

export const BOOKING_PREFIX = 'Discovery call:';

export type EnquiryKind = 'booking' | 'quote' | 'message';

export interface EnquiryInput {
  kind: EnquiryKind;
  name: string;
  email: string;
  phone?: string | undefined;
  subject: string;
  message: string;
  /** For bookings: the slot, so it can be marked taken. */
  slot?: { date: string; time: string } | undefined;
  /** The chat behind it. For the team only, never in the visitor's email. */
  transcript?: string | undefined;
  /** The page the visitor was reading. */
  page?: string | null | undefined;
  ipHash?: string | null | undefined;
  userAgent?: string | null | undefined;
}

export interface SavedEnquiry {
  /** Shown to the visitor, e.g. `SM-1042`. */
  reference: string;
  /** Did the team get an email about it? */
  teamNotified: boolean;
  /** Bookings only: did the visitor get a confirmation email? */
  visitorNotified?: boolean;
}

export interface EnquiryStore {
  /** Taken slots, keyed `YYYY-MM-DD HH:MM`. */
  takenSlots(): Promise<Set<string>>;
  /** Slot keys this email has booked, newest first. */
  bookingsFor(email: string): Promise<string[]>;
  save(input: EnquiryInput): Promise<SavedEnquiry>;
}

export function slotKey(date: string, time: string): string {
  return `${date} ${normaliseTime(time)}`;
}

/** `Discovery call: 2026-12-08 10:00 NPT` → `2026-12-08 10:00`. */
export function slotKeyFromSubject(subject: string | null): string | null {
  if (!subject?.startsWith(BOOKING_PREFIX)) return null;
  const match = /(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})/.exec(subject);
  return match ? slotKey(match[1] as string, match[2] as string) : null;
}

/* ------------------------------------------------------------------------ */
/* Database store                                                           */
/* ------------------------------------------------------------------------ */

export function databaseStore(): EnquiryStore {
  return {
    async takenSlots() {
      const { contactSubmissions, db } = await import('@softmato/db');
      const since = new Date(Date.now() - 30 * 86_400_000);
      const rows = await db
        .select({ subject: contactSubmissions.subject })
        .from(contactSubmissions)
        .where(
          and(
            like(contactSubmissions.subject, `${BOOKING_PREFIX}%`),
            gte(contactSubmissions.createdAt, since),
          ),
        );
      const keys = new Set<string>();
      for (const row of rows) {
        const key = slotKeyFromSubject(row.subject);
        if (key) keys.add(key);
      }
      return keys;
    },

    async bookingsFor(email) {
      const { contactSubmissions, db } = await import('@softmato/db');
      const since = new Date(Date.now() - 30 * 86_400_000);
      const rows = await db
        .select({ subject: contactSubmissions.subject })
        .from(contactSubmissions)
        .where(
          and(
            eq(sql`lower(${contactSubmissions.email})`, email.toLowerCase()),
            like(contactSubmissions.subject, `${BOOKING_PREFIX}%`),
            gte(contactSubmissions.createdAt, since),
          ),
        )
        .orderBy(desc(contactSubmissions.createdAt));
      return rows
        .map((r) => slotKeyFromSubject(r.subject))
        .filter((k): k is string => Boolean(k));
    },

    async save(input) {
      const { contactSubmissions, db } = await import('@softmato/db');
      const forTeam = teamMessage(input);
      const [saved] = await db
        .insert(contactSubmissions)
        .values({
          name: input.name,
          email: input.email,
          phone: input.phone ?? null,
          subject: input.subject,
          message: forTeam,
          ipHash: input.ipHash ?? null,
          userAgent: input.userAgent ?? null,
        })
        .returning({ id: contactSubmissions.id });

      if (!saved) throw new Error('The enquiry could not be saved');
      const reference = `SM-${saved.id}`;

      // The live view on /admin/leads still reads this.
      mirrorToMemory(input, reference);

      // Saved first, emailed second: a failed email never loses an enquiry.
      const { notifyContact } = await import('@/lib/contact/notify');
      const team = await notifyContact({
        id: saved.id,
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        subject: input.subject,
        message: forTeam,
      }).catch(() => ({ sent: false }));

      let visitorNotified: boolean | undefined;
      if (input.kind === 'booking' && input.slot) {
        const { sendEmail } = await import('@/lib/email/send');
        const { bookingClientEmail } =
          await import('@/lib/email/templates/booking-confirmation');
        const result = await sendEmail({
          to: input.email,
          template: bookingClientEmail({
            bookingId: reference,
            name: input.name,
            email: input.email,
            ...(input.phone ? { phone: input.phone } : {}),
            date: input.slot.date,
            time: input.slot.time,
            details: input.message,
          }),
        }).catch(() => ({ sent: false }));
        visitorNotified = result.sent;
      }

      return {
        reference,
        teamNotified: team.sent,
        ...(visitorNotified !== undefined ? { visitorNotified } : {}),
      };
    },
  };
}

/** What the founders read: the enquiry, then how the chat got there. */
export function teamMessage(input: EnquiryInput): string {
  return [
    input.message,
    input.page ? `Page: softmato.com${input.page}` : null,
    input.transcript ? `--- Chat with Mato ---\n${input.transcript}` : null,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function mirrorToMemory(input: EnquiryInput, reference: string): void {
  try {
    if (input.kind === 'booking' && input.slot) {
      recordBooking({
        name: input.name,
        email: input.email,
        date: input.slot.date,
        time: input.slot.time,
        details: `${reference}: ${input.message}`,
        ...(input.phone ? { phone: input.phone } : {}),
      });
    } else if (input.kind === 'quote') {
      recordLead({
        name: input.name,
        email: input.email,
        requirements: `${reference}: ${input.message}`,
        ...(input.phone ? { phone: input.phone } : {}),
      });
    } else {
      recordSupportRequest({
        name: input.name,
        email: input.email,
        message: `${reference}: ${input.message}`,
        ...(input.phone ? { phone: input.phone } : {}),
      });
    }
  } catch {
    // The database row is the record; this is only a convenience view.
  }
}

/* ------------------------------------------------------------------------ */
/* Memory store, for tests                                                  */
/* ------------------------------------------------------------------------ */

export function memoryStore(): EnquiryStore & { saved: EnquiryInput[] } {
  const saved: EnquiryInput[] = [];
  return {
    saved,
    async takenSlots() {
      const keys = new Set<string>();
      for (const s of saved) {
        if (s.slot) keys.add(slotKey(s.slot.date, s.slot.time));
      }
      return keys;
    },
    async bookingsFor(email) {
      return saved
        .filter((s) => s.slot && s.email.toLowerCase() === email.toLowerCase())
        .map((s) => slotKey(s.slot!.date, s.slot!.time))
        .reverse();
    },
    async save(input) {
      saved.push(input);
      return {
        reference: `SM-${saved.length}`,
        teamNotified: true,
        ...(input.kind === 'booking' ? { visitorNotified: true } : {}),
      };
    },
  };
}
