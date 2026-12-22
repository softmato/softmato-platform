/**
 * The things the website assistant can actually do.
 *
 * Each tool has a JSON schema the model sees, a zod schema the server checks
 * the model's arguments against, and an executor. A tool never trusts the
 * model: dates must be real open slots, emails must be emails, and anything
 * that saves or sends needs the visitor to have said yes first.
 *
 * Results go two places. The model reads them to write its answer, and the
 * chat widget reads them to draw cards (slot picker, plan cards, booking
 * confirmation), so `data` is kept plain and small.
 */

import { z } from 'zod';

import { TIERS } from '@/lib/plans/tiers';
import { normalisePhone, PHONE_HELP } from '@/lib/contact/phone';
import { UPCOMING_PRODUCTS } from '@/lib/products/upcoming';

import type { LlmTool } from './agent/llm';
import { BOOKING_PREFIX, slotKey, type EnquiryStore } from './agent/store';
import { gavePhone } from './agent/visitor';
import { speakSlot } from './format-reply';
import { retrieveContext } from './retrieve-context';
import { generateSlots, isOfferedSlot } from './slots';

export interface CatalogItem {
  title: string;
  url: string;
  summary: string;
  status?: string;
}

export interface Catalog {
  services(): Promise<CatalogItem[]>;
  products(): Promise<CatalogItem[]>;
  /** Everything a service page says, by its slug. */
  service(slug: string): Promise<{ title: string; text: string } | null>;
}

export interface ToolContext {
  store: EnquiryStore;
  catalog: Catalog;
  now?: Date;
  /** Budget check for tools that save or send. False means slow down. */
  allowWrite?: () => boolean;
  ipHash?: string | null;
  userAgent?: string | null;
  /**
   * The visitor's latest message. Tools that save or send check it for a
   * clear yes, so the model cannot book or send on its own say-so.
   */
  lastUserMessage?: string;
  /** Everything the visitor wrote. A phone number must come from here. */
  visitorWords?: string;
  /** The chat so far, saved with an enquiry so the founders have context. */
  transcript?: string;
  /** The page the visitor is reading (see `readingPage`). */
  page?: string | null;
}

export interface ToolResult {
  tool: string;
  ok: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

/* ------------------------------------------------------------------------ */
/* Definitions the model sees                                               */
/* ------------------------------------------------------------------------ */

const contactFields = {
  name: { type: 'string', description: "The visitor's name, as they gave it." },
  email: {
    type: 'string',
    description: "The visitor's email address, as they typed it.",
  },
  phone: {
    type: 'string',
    description:
      'Phone or WhatsApp number, exactly as the visitor typed it. Never guess or fill in one.',
  },
  visitor_confirmed: {
    type: 'boolean',
    description:
      'True only if you showed the visitor a short summary of what you are about to send and they clearly said yes.',
  },
};

export const AI_TOOL_DEFINITIONS: LlmTool[] = [
  {
    name: 'search_knowledge',
    description:
      "Search Softmato's own notes: company, founders, how projects run, process, policies, payments, hosting, support, FAQ. Use it before answering any factual question about Softmato you are not sure of.",
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'What to look up, in a few words.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'list_services',
    description:
      'The services Softmato offers right now, with a link to each service page.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'get_service_details',
    description:
      'Everything one service page says: what is included, how the work goes, common questions. Use it when the visitor asks about a particular service, or is reading its page.',
    parameters: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description:
            'The last part of the service link, e.g. "seo" from /services/seo. list_services has them.',
        },
      },
      required: ['slug'],
    },
  },
  {
    name: 'get_plans',
    description:
      'The three plans (Static, Advanced, Custom) and what each includes for a website and for a mobile app. Use for any question about pricing, packages or which plan fits. Plans have no fixed prices.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'list_products',
    description:
      "Softmato's own products (live and in development), with links.",
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'get_available_slots',
    description:
      'Open 15-minute discovery call times with the founders, in Nepal time. Always call this before offering or booking a time.',
    parameters: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description:
            'Only this day, as YYYY-MM-DD. Leave out to get the next open times.',
        },
        part_of_day: {
          type: 'string',
          enum: ['morning', 'afternoon'],
          description: 'Only morning or only afternoon times.',
        },
        purpose: {
          type: 'string',
          enum: ['show', 'check'],
          description:
            '"show" (default) draws a time picker for the visitor. Use "check" to quietly confirm a time the visitor already picked is still open.',
        },
      },
    },
  },
  {
    name: 'ask_contact_details',
    description:
      'Shows the visitor a short form for their name, phone number and email, with a button that confirms and sends. Use it instead of asking for these one by one, once you know what the call, quote or message is about. Pressing the button comes back to you as their yes together with the details.',
    parameters: {
      type: 'object',
      properties: {
        purpose: {
          type: 'string',
          enum: ['booking', 'quote', 'message'],
          description: 'What happens once they press the button.',
        },
        summary: {
          type: 'string',
          description:
            'One line shown above the form saying what will be booked or sent, in the visitor\'s language. E.g. "Call on Mon 7 Dec, 10:00 am, about an online shop".',
        },
        name: { type: 'string', description: 'Their name, if they gave it.' },
        phone: { type: 'string', description: 'Their phone, if they gave it.' },
        email: { type: 'string', description: 'Their email, if they gave it.' },
      },
      required: ['purpose', 'summary'],
    },
  },
  {
    name: 'book_discovery_call',
    description:
      'Book a 15-minute discovery call in one of the open slots. Needs name, phone, email, the slot (date + time exactly as get_available_slots returned it) and what they want to talk about. Confirm with the visitor first.',
    parameters: {
      type: 'object',
      properties: {
        ...contactFields,
        date: { type: 'string', description: 'Slot date, YYYY-MM-DD.' },
        time: { type: 'string', description: 'Slot time, e.g. "14:00 NPT".' },
        topic: {
          type: 'string',
          description:
            'What the visitor wants to talk about, in a sentence or two.',
        },
      },
      required: [
        'name',
        'phone',
        'email',
        'date',
        'time',
        'topic',
        'visitor_confirmed',
      ],
    },
  },
  {
    name: 'request_quote',
    description:
      "Send the visitor's project to the founders so they can get back with a quote. Gather the project details in conversation first, then confirm with the visitor.",
    parameters: {
      type: 'object',
      properties: {
        ...contactFields,
        company: { type: 'string', description: 'Business name, if given.' },
        project_type: {
          type: 'string',
          enum: [
            'website',
            'mobile_app',
            'website_and_app',
            'custom_software',
            'design',
            'seo_marketing',
            'other',
          ],
          description: 'What kind of project it is.',
        },
        plan: {
          type: 'string',
          enum: ['static', 'advanced', 'custom', 'not_sure'],
          description: 'Which plan seems to fit, if discussed.',
        },
        description: {
          type: 'string',
          description:
            "The project in the visitor's own terms: what it should do, who uses it, must-have features.",
        },
        budget: {
          type: 'string',
          description: 'Budget, only if they gave one.',
        },
        timeline: {
          type: 'string',
          description: 'When they need it, only if they said.',
        },
      },
      required: [
        'name',
        'phone',
        'email',
        'project_type',
        'description',
        'visitor_confirmed',
      ],
    },
  },
  {
    name: 'message_team',
    description:
      'Pass a message to the founders when the visitor wants a person, has a question you cannot answer, or needs support. Confirm with the visitor first.',
    parameters: {
      type: 'object',
      properties: {
        ...contactFields,
        message: {
          type: 'string',
          description:
            'The message for the team, with enough context to reply.',
        },
      },
      required: ['name', 'phone', 'email', 'message', 'visitor_confirmed'],
    },
  },
];

/* ------------------------------------------------------------------------ */
/* Argument checks                                                          */
/* ------------------------------------------------------------------------ */

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Ask the visitor for their name.'),
  email: z
    .string()
    .trim()
    .email('That email does not look right. Ask the visitor to check it.'),
  phone: z
    .string()
    .default('')
    .transform((raw, issue) => {
      const phone = normalisePhone(raw);
      if (phone) return phone;
      issue.addIssue({
        code: 'custom',
        message: `${raw.trim() ? PHONE_HELP : 'The founders need a phone number to reach the visitor.'} Call ask_contact_details now, so they can type it.`,
      });
      return z.NEVER;
    }),
  visitor_confirmed: z.literal(true, {
    errorMap: () => ({
      message:
        'Not sent. Show the visitor a short summary and ask them to confirm first.',
    }),
  }),
});

const bookSchema = contactSchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD.'),
  time: z.string().trim().min(4),
  topic: z.string().trim().min(3, 'Ask what they want to talk about.'),
});

const quoteSchema = contactSchema.extend({
  company: optionalText,
  project_type: z.string().trim().min(2),
  plan: optionalText,
  description: z
    .string()
    .trim()
    .min(15, 'Ask a little more about the project before sending it.'),
  budget: optionalText,
  timeline: optionalText,
});

const messageSchema = contactSchema.extend({
  message: z.string().trim().min(5),
});

/* ------------------------------------------------------------------------ */
/* Executors                                                                */
/* ------------------------------------------------------------------------ */

const WRITE_TOOLS = new Set([
  'book_discovery_call',
  'request_quote',
  'message_team',
]);

export async function executeTool(
  tool: string,
  rawArgs: string | Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  let args: Record<string, unknown>;
  try {
    args =
      typeof rawArgs === 'string'
        ? ((rawArgs.trim() ? JSON.parse(rawArgs) : {}) as Record<
            string,
            unknown
          >)
        : rawArgs;
  } catch {
    return { tool, ok: false, error: 'The arguments were not valid JSON.' };
  }

  if (
    WRITE_TOOLS.has(tool) &&
    ctx.lastUserMessage !== undefined &&
    !saidYes(ctx.lastUserMessage)
  ) {
    return {
      tool,
      ok: false,
      error:
        'Not done yet. Show the visitor a one-line summary of what you will send or book, ask them to confirm, and wait for their yes.',
    };
  }

  if (WRITE_TOOLS.has(tool) && ctx.allowWrite && !ctx.allowWrite()) {
    return {
      tool,
      ok: false,
      error:
        'Too many requests from this visitor in a short time. Tell them to use the contact page at /contact instead.',
    };
  }

  if (
    WRITE_TOOLS.has(tool) &&
    ctx.visitorWords !== undefined &&
    !gavePhone(ctx.visitorWords, normalisePhone(String(args.phone ?? '')) ?? '')
  ) {
    return {
      tool,
      ok: false,
      error:
        'The visitor has not given that phone number. Call ask_contact_details so they can type it themselves.',
    };
  }

  try {
    switch (tool) {
      case 'search_knowledge':
        return await searchKnowledge(args);
      case 'list_services':
        return {
          tool,
          ok: true,
          data: { services: await ctx.catalog.services() },
        };
      case 'get_service_details':
        return await serviceDetails(args, ctx);
      case 'ask_contact_details':
        return askContactDetails(args, ctx);
      case 'list_products':
        return {
          tool,
          ok: true,
          data: { products: await ctx.catalog.products() },
        };
      case 'get_plans':
        return getPlans();
      case 'get_available_slots':
        return await getSlots(args, ctx);
      case 'book_discovery_call':
        return await bookCall(args, ctx);
      case 'request_quote':
        return await requestQuote(args, ctx);
      case 'message_team':
        return await messageTeam(args, ctx);
      default:
        return { tool, ok: false, error: `There is no tool called ${tool}.` };
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        tool,
        ok: false,
        error: err.issues.map((i) => i.message).join(' '),
      };
    }
    console.error(`[ai] tool ${tool} failed:`, err);
    return {
      tool,
      ok: false,
      error:
        'Something went wrong on our side. Apologise and suggest the contact page at /contact.',
    };
  }
}

const NEPALI_YES = new Set([
  'हो',
  'हजुर',
  'हुन्छ',
  'हस्',
  'ठीक',
  'ठिक',
  'ओके',
  'गर्नुस्',
  'गर्नुहोस्',
  'पठाउनुस्',
  'पठाउनुहोस्',
]);
const NEPALI_NO = new Set([
  'होइन',
  'हैन',
  'छैन',
  'हुँदैन',
  'पर्दैन',
  'पर्खनुस्',
  'पर्खनुहोस्',
]);

/**
 * Did the visitor's latest message agree to go ahead? Deliberately simple:
 * a clear yes in English or romanised Nepali, and no "no" or "wait" at the
 * start.
 */
export function saidYes(message: string): boolean {
  const text = message.trim().toLowerCase();

  // Devanagari, word by word: \b only knows Latin letters, and हो (yes) is
  // also the start of होटल (hotel) and होइन (no).
  const words = text.split(/[\s,.!?।]+/);
  if (words.some((w) => NEPALI_NO.has(w))) return false;
  if (words.some((w) => NEPALI_YES.has(w))) return true;

  if (/^(no|nope|nah|not|don'?t|wait|hold on|change|cancel)\b/.test(text)) {
    return false;
  }
  return /\b(yes|yeah|yep|yup|ya|ok|okay|okk?|sure|confirm(ed)?|go ahead|book it|send it|do it|please do|correct|sounds good|perfect|that'?s right|haan|ho|hajur|hunchh?a|hus|thik chh?a|thikchh?a)\b/.test(
    text,
  );
}

async function searchKnowledge(
  args: Record<string, unknown>,
): Promise<ToolResult> {
  const query = String(args.query ?? '').trim();
  const found = await retrieveContext(query, 4);
  return {
    tool: 'search_knowledge',
    ok: true,
    data: {
      results: found.map((c) => ({ source: c.filename, text: c.content })),
    },
  };
}

async function serviceDetails(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  const tool = 'get_service_details';
  // Models pass "/services/seo" as often as "seo".
  const slug = String(args.slug ?? '')
    .split('/')
    .pop() as string;
  const found = await ctx.catalog.service(slug);
  return found
    ? { tool, ok: true, data: { ...found, url: `/services/${slug}` } }
    : {
        tool,
        ok: false,
        error: `There is no service "${slug}". Call list_services for the real ones.`,
      };
}

const CONTACT_PURPOSES = ['booking', 'quote', 'message'];

/** Draws the contact form. What the model prefills must be the visitor's. */
function askContactDetails(
  args: Record<string, unknown>,
  ctx: ToolContext,
): ToolResult {
  const said = (ctx.visitorWords ?? '').toLowerCase();
  const given = (key: 'name' | 'email') => {
    const value = String(args[key] ?? '').trim();
    return value && said.includes(value.toLowerCase()) ? value : '';
  };
  const phone = normalisePhone(String(args.phone ?? ''));
  const purpose = String(args.purpose ?? '');
  return {
    tool: 'ask_contact_details',
    ok: true,
    data: {
      purpose: CONTACT_PURPOSES.includes(purpose) ? purpose : 'message',
      summary: String(args.summary ?? '')
        .trim()
        .slice(0, 200),
      name: given('name'),
      email: given('email'),
      phone: phone && gavePhone(said, phone) ? phone : '',
      note: 'The form is on their screen. Write one short line asking them to fill it in, then stop. Do not book or send anything yet.',
    },
  };
}

function getPlans(): ToolResult {
  return {
    tool: 'get_plans',
    ok: true,
    data: {
      note: 'Each plan includes everything in the one before it. There are no fixed prices: the founders quote after they understand the project. Full details at /plans.',
      plans: TIERS.map((t) => ({
        id: t.id,
        name: t.name,
        tagline: t.tagline,
        website: t.web.map(stripLinks),
        app: t.app.map(stripLinks),
        ...(t.both ? { both: t.both.map(stripLinks) } : {}),
      })),
      url: '/plans',
    },
  };
}

/** `Your own [client portal](/client-portal)` → `Your own client portal`. */
function stripLinks(line: string): string {
  return line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

async function openSlots(ctx: ToolContext) {
  const taken = await ctx.store.takenSlots();
  return generateSlots(ctx.now ?? new Date()).filter(
    (s) => !taken.has(slotKey(s.date, s.time)),
  );
}

async function getSlots(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  let slots = await openSlots(ctx);
  const date = typeof args.date === 'string' ? args.date : undefined;
  const part = typeof args.part_of_day === 'string' ? args.part_of_day : '';

  if (date) slots = slots.filter((s) => s.date === date);
  if (part === 'morning') slots = slots.filter((s) => s.time < '12:00');
  if (part === 'afternoon') slots = slots.filter((s) => s.time >= '12:00');

  const shown = slots.slice(0, 8).map((s) => ({
    date: s.date,
    time: s.time,
    label: speakSlot(s.date, s.time),
  }));

  return {
    tool: 'get_available_slots',
    ok: true,
    data: {
      purpose: args.purpose === 'check' ? 'check' : 'show',
      timezone: 'Nepal time (UTC+5:45)',
      lengthMinutes: 15,
      slots: shown,
      ...(shown.length === 0
        ? {
            note: date
              ? 'Nothing open that day. Offer to look at other days.'
              : 'Nothing open in the next two weeks. Offer to pass a message to the team instead.',
          }
        : {}),
    },
  };
}

async function bookCall(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  const parsed = bookSchema.parse(args);
  const now = ctx.now ?? new Date();

  // One upcoming call per person. A second "yes" must not book a second slot.
  const nowKey = slotKey(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(
      now,
    ),
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kathmandu',
    }).format(now),
  );
  const upcoming = (await ctx.store.bookingsFor(parsed.email)).find(
    (k) => k > nowKey,
  );
  if (upcoming) {
    const [date, time] = upcoming.split(' ') as [string, string];
    return {
      tool: 'book_discovery_call',
      ok: false,
      error: `This email already has a call booked for ${speakSlot(date, time)}. Do not book another. If they want a different time, offer to pass a message to the team with message_team.`,
    };
  }

  const taken = await ctx.store.takenSlots();
  const key = slotKey(parsed.date, parsed.time);
  if (!isOfferedSlot(parsed.date, parsed.time, now) || taken.has(key)) {
    const open = (await openSlots(ctx)).slice(0, 4);
    return {
      tool: 'book_discovery_call',
      ok: false,
      error: `${parsed.date} ${parsed.time} is not open. Open times: ${open
        .map((s) => `${s.date} ${s.time}`)
        .join(', ')}`,
      data: {
        slots: open.map((s) => ({
          date: s.date,
          time: s.time,
          label: speakSlot(s.date, s.time),
        })),
      },
    };
  }

  const saved = await ctx.store.save({
    kind: 'booking',
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    subject: `${BOOKING_PREFIX} ${parsed.date} ${parsed.time} (website chat)`,
    message: parsed.topic,
    slot: { date: parsed.date, time: parsed.time },
    transcript: ctx.transcript,
    page: ctx.page,
    ipHash: ctx.ipHash,
    userAgent: ctx.userAgent,
  });

  return {
    tool: 'book_discovery_call',
    ok: true,
    data: {
      reference: saved.reference,
      when: speakSlot(parsed.date, parsed.time),
      date: parsed.date,
      time: parsed.time,
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email,
      confirmationEmailSent: Boolean(saved.visitorNotified),
    },
  };
}

const PROJECT_LABELS: Record<string, string> = {
  website: 'Website',
  mobile_app: 'Mobile app',
  website_and_app: 'Website and app',
  custom_software: 'Custom software',
  design: 'Design',
  seo_marketing: 'SEO and marketing',
  other: 'Project',
};

async function requestQuote(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  const parsed = quoteSchema.parse(args);
  const label = PROJECT_LABELS[parsed.project_type] ?? 'Project';

  const lines = [
    parsed.description,
    '',
    `Type: ${label}`,
    parsed.plan && parsed.plan !== 'not_sure' ? `Plan: ${parsed.plan}` : null,
    parsed.company ? `Company: ${parsed.company}` : null,
    parsed.budget ? `Budget: ${parsed.budget}` : null,
    parsed.timeline ? `Timeline: ${parsed.timeline}` : null,
    '',
    'Sent from the website chat.',
  ].filter((l): l is string => l !== null);

  const saved = await ctx.store.save({
    kind: 'quote',
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    subject: `Quote request: ${label}${parsed.company ? ` for ${parsed.company}` : ''}`,
    message: lines.join('\n'),
    transcript: ctx.transcript,
    page: ctx.page,
    ipHash: ctx.ipHash,
    userAgent: ctx.userAgent,
  });

  return {
    tool: 'request_quote',
    ok: true,
    data: {
      reference: saved.reference,
      projectType: label,
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email,
      reply:
        'The founders get back by phone or email, usually within one working day.',
    },
  };
}

async function messageTeam(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<ToolResult> {
  const parsed = messageSchema.parse(args);

  const saved = await ctx.store.save({
    kind: 'message',
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    subject: 'Message from the website chat',
    message: parsed.message,
    transcript: ctx.transcript,
    page: ctx.page,
    ipHash: ctx.ipHash,
    userAgent: ctx.userAgent,
  });

  return {
    tool: 'message_team',
    ok: true,
    data: {
      reference: saved.reference,
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email,
      reply:
        'The founders get back by phone or email, usually within one working day.',
    },
  };
}

/* ------------------------------------------------------------------------ */
/* Catalog                                                                  */
/* ------------------------------------------------------------------------ */

/** About 1,500 tokens: a whole service page, with room to spare. */
const MAX_SERVICE_CHARS = 6_000;

/**
 * Services and products from the CMS, the same rows the site shows. If the
 * database cannot be reached the assistant still answers, from the knowledge
 * notes and the products listed in code.
 */
export function cmsCatalog(): Catalog {
  return {
    async services() {
      try {
        const { listPublishedServices } =
          await import('@/lib/cms/public-queries');
        const rows = await listPublishedServices();
        if (rows.length > 0) {
          return rows.map((r) => ({
            title: r.title,
            url: `/services/${r.slug}`,
            summary: r.summary ?? '',
          }));
        }
      } catch (err) {
        console.warn('[ai] services from CMS failed:', err);
      }
      return fallbackServices();
    },
    async service(slug) {
      try {
        const { getService } = await import('@/lib/cms/public-queries');
        const row = await getService(slug);
        return row
          ? {
              title: row.title,
              text: `${row.summary ?? ''}\n\n${row.body}`
                .trim()
                .slice(0, MAX_SERVICE_CHARS),
            }
          : null;
      } catch (err) {
        console.warn('[ai] service page from CMS failed:', err);
        return null;
      }
    },
    async products() {
      const upcoming = UPCOMING_PRODUCTS.map((p) => ({
        title: p.title,
        url: `/products/${p.slug}`,
        summary: p.tagline,
        status: p.status,
      }));
      try {
        const { listPublishedProducts } =
          await import('@/lib/cms/public-queries');
        const rows = await listPublishedProducts();
        return [
          ...rows.map((r) => ({
            title: r.title,
            url: `/products/${r.slug}`,
            summary: r.tagline ?? '',
            status: 'Live',
          })),
          ...upcoming,
        ];
      } catch (err) {
        console.warn('[ai] products from CMS failed:', err);
        return upcoming;
      }
    },
  };
}

function fallbackServices(): CatalogItem[] {
  return [
    {
      title: 'Web development',
      url: '/services',
      summary: 'Websites and web apps, built for phones and desktops.',
    },
    {
      title: 'App development',
      url: '/services',
      summary: 'One app for iPhone and Android.',
    },
    {
      title: 'Web and app design',
      url: '/services',
      summary: 'Screens and flows designed before anything is built.',
    },
    {
      title: 'SEO',
      url: '/services',
      summary: 'Help people find you on Google.',
    },
    {
      title: 'Digital marketing',
      url: '/services',
      summary: 'Social media and campaigns for your brand.',
    },
  ];
}
