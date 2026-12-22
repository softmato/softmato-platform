import { describe, it, expect } from 'vitest';

import { retrieveContext } from '../lib/ai/retrieve-context';
import { buildSystemPrompt } from '../lib/ai/system-prompt';
import {
  AI_TOOL_DEFINITIONS,
  executeTool,
  saidYes,
  type Catalog,
  type ToolContext,
} from '../lib/ai/tools';
import {
  memoryStore,
  slotKeyFromSubject,
  teamMessage,
} from '../lib/ai/agent/store';
import { gavePhone, readingPage } from '../lib/ai/agent/visitor';
import {
  completeWithFailover,
  providersFromEnv,
  type LlmProvider,
  type LlmRequest,
  type LlmResponse,
} from '../lib/ai/agent/llm';
import {
  runAgent,
  cleanHistory,
  stripRecords,
  type AgentEvent,
} from '../lib/ai/agent/run';

const catalog: Catalog = {
  async services() {
    return [
      { title: 'Web development', url: '/services/web', summary: 'Sites' },
    ];
  },
  async products() {
    return [];
  },
  async service(slug) {
    return slug === 'seo' ? { title: 'SEO', text: 'We fix titles.' } : null;
  },
};

function context(): ToolContext & { store: ReturnType<typeof memoryStore> } {
  return { store: memoryStore(), catalog };
}

/** A model that plays back a script, one response per call. */
function scripted(responses: Array<Partial<LlmResponse>>): LlmProvider & {
  requests: LlmRequest[];
} {
  const requests: LlmRequest[] = [];
  let i = 0;
  return {
    id: 'fake:model',
    requests,
    async complete(req) {
      requests.push(structuredClone(req));
      const next = responses[i] ?? { text: 'done' };
      i += 1;
      return { text: '', toolCalls: [], provider: 'fake:model', ...next };
    },
  };
}

const confirmedVisitor = {
  name: 'Ram Thapa',
  phone: '9841234567',
  email: 'ram.thapa@softmato-test.invalid',
  visitor_confirmed: true,
};

describe('knowledge retrieval', () => {
  it('finds pricing notes for a cost question', async () => {
    const found = await retrieveContext('How much does a website cost?');
    expect(found.some((c) => c.filename === 'pricing.md')).toBe(true);
  });

  it('falls back to the company overview for unknown terms', async () => {
    const found = await retrieveContext('random unmapped queryxyz');
    expect(found.some((c) => c.filename === 'company.md')).toBe(true);
  });
});

describe('system prompt', () => {
  it('carries today in Nepal time and the no-guessing rules', () => {
    const prompt = buildSystemPrompt(new Date('2026-12-06T09:00:00Z'));
    expect(prompt).toContain('2026-12-06');
    expect(prompt).toContain('Never give a price');
    expect(prompt).toContain('never claim to be a person');
    expect(prompt).toContain('You are Mato');
  });
});

describe('tools', () => {
  it('registers every tool with an object schema', () => {
    const names = AI_TOOL_DEFINITIONS.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'search_knowledge',
        'list_services',
        'get_service_details',
        'get_plans',
        'list_products',
        'get_available_slots',
        'ask_contact_details',
        'book_discovery_call',
        'request_quote',
        'message_team',
      ]),
    );
    for (const t of AI_TOOL_DEFINITIONS) {
      expect(t.parameters.type).toBe('object');
    }
  });

  it('offers only future slots, each with a spoken label', async () => {
    const res = await executeTool('get_available_slots', {}, context());
    expect(res.ok).toBe(true);
    const slots = res.data?.slots as Array<{ date: string; label: string }>;
    expect(slots.length).toBeGreaterThan(0);
    const today = new Date().toISOString().slice(0, 10);
    for (const s of slots) {
      expect(s.date >= today).toBe(true);
      expect(s.label).toMatch(/\(\d{1,2} \w{3} \d{4}\)/);
    }
  });

  it('filters slots to the afternoon', async () => {
    const res = await executeTool(
      'get_available_slots',
      { part_of_day: 'afternoon' },
      context(),
    );
    const slots = res.data?.slots as Array<{ time: string }>;
    for (const s of slots) expect(s.time >= '12:00').toBe(true);
  });

  it('books an open slot and then treats it as taken', async () => {
    const ctx = context();
    const open = await executeTool('get_available_slots', {}, ctx);
    const slot = (
      open.data?.slots as Array<{ date: string; time: string }>
    )[0]!;

    const booked = await executeTool(
      'book_discovery_call',
      {
        ...confirmedVisitor,
        date: slot.date,
        time: slot.time,
        topic: 'A shop website',
      },
      ctx,
    );
    expect(booked.ok).toBe(true);
    expect(booked.data?.reference).toBe('SM-1');
    expect(ctx.store.saved[0]?.subject).toContain(slot.date);
    expect(slotKeyFromSubject(ctx.store.saved[0]!.subject)).toBe(
      `${slot.date} ${slot.time.slice(0, 5)}`,
    );

    const again = await executeTool(
      'book_discovery_call',
      {
        ...confirmedVisitor,
        email: 'sita@softmato-test.invalid',
        date: slot.date,
        time: slot.time,
        topic: 'Second try',
      },
      ctx,
    );
    expect(again.ok).toBe(false);
    expect(again.error).toContain('not open');

    const after = await executeTool('get_available_slots', {}, ctx);
    const keys = (
      after.data?.slots as Array<{ date: string; time: string }>
    ).map((s) => `${s.date} ${s.time}`);
    expect(keys).not.toContain(`${slot.date} ${slot.time}`);
  });

  it('refuses a slot that was never offered and suggests open ones', async () => {
    const res = await executeTool(
      'book_discovery_call',
      {
        ...confirmedVisitor,
        date: '2020-01-01',
        time: '14:00 NPT',
        topic: 'x y z',
      },
      context(),
    );
    expect(res.ok).toBe(false);
    expect(Array.isArray(res.data?.slots)).toBe(true);
  });

  it('will not save anything the visitor has not confirmed', async () => {
    const ctx = context();
    const res = await executeTool(
      'message_team',
      {
        ...confirmedVisitor,
        visitor_confirmed: false,
        message: 'Call me please',
      },
      ctx,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toContain('confirm');
    expect(ctx.store.saved).toHaveLength(0);
  });

  it('rejects a bad email with a message the model can act on', async () => {
    const res = await executeTool(
      'request_quote',
      {
        ...confirmedVisitor,
        email: 'not-an-email',
        project_type: 'website',
        description: 'A website for my momo shop with an online menu',
      },
      context(),
    );
    expect(res.ok).toBe(false);
    expect(res.error).toContain('email');
  });

  it('saves a quote request with the project details', async () => {
    const ctx = context();
    const res = await executeTool(
      'request_quote',
      {
        ...confirmedVisitor,
        project_type: 'website_and_app',
        plan: 'advanced',
        company: 'Thapa Momo',
        description: 'Online ordering for three momo outlets in Lalitpur',
        timeline: 'Before Dashain',
      },
      ctx,
    );
    expect(res.ok).toBe(true);
    const saved = ctx.store.saved[0]!;
    expect(saved.subject).toBe('Quote request: Website and app for Thapa Momo');
    expect(saved.message).toContain('Timeline: Before Dashain');
  });

  it('stops writes when the rate budget is spent', async () => {
    const ctx = { ...context(), allowWrite: () => false };
    const res = await executeTool(
      'message_team',
      { ...confirmedVisitor, message: 'Hello there team' },
      ctx,
    );
    expect(res.ok).toBe(false);
    expect(ctx.store.saved).toHaveLength(0);
  });

  it('returns plans without prices', async () => {
    const res = await executeTool('get_plans', {}, context());
    const plans = res.data?.plans as Array<{ name: string; website: string[] }>;
    expect(plans.map((p) => p.name)).toEqual(['Static', 'Advanced', 'Custom']);
    expect(JSON.stringify(plans)).not.toMatch(/Rs\.?|NPR|\$/);
    expect(JSON.stringify(plans)).not.toContain('](');
  });

  it('needs a clear yes in the latest message before booking', async () => {
    const ctx = {
      ...context(),
      lastUserMessage: 'Sita, sita@example.com, momo shop site',
    };
    const open = await executeTool('get_available_slots', {}, ctx);
    const slot = (
      open.data?.slots as Array<{ date: string; time: string }>
    )[0]!;
    const args = {
      ...confirmedVisitor,
      date: slot.date,
      time: slot.time,
      topic: 'Momo shop',
    };

    const early = await executeTool('book_discovery_call', args, ctx);
    expect(early.ok).toBe(false);
    expect(ctx.store.saved).toHaveLength(0);

    const later = await executeTool('book_discovery_call', args, {
      ...ctx,
      lastUserMessage: 'yes please',
    });
    expect(later.ok).toBe(true);
  });

  it('books only one upcoming call per email', async () => {
    const ctx = context();
    const open = await executeTool('get_available_slots', {}, ctx);
    const [a, b] = open.data?.slots as Array<{ date: string; time: string }>;
    const first = await executeTool(
      'book_discovery_call',
      { ...confirmedVisitor, date: a!.date, time: a!.time, topic: 'Momo shop' },
      ctx,
    );
    const second = await executeTool(
      'book_discovery_call',
      { ...confirmedVisitor, date: b!.date, time: b!.time, topic: 'Momo shop' },
      ctx,
    );
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    expect(second.error).toContain('already has a call booked');
  });

  it('reads yes and no the way a visitor writes them', () => {
    for (const yes of [
      'yes',
      'Yes, book it',
      'ok',
      'haan',
      'ho, thik cha',
      'sure go ahead',
      'हुन्छ',
      'हो, पठाउनुस्',
      "Yes, go ahead. I'm Sita. Phone: +9779841234567. Email: s@x.com",
    ])
      expect(saidYes(yes)).toBe(true);
    for (const no of [
      'no',
      'wait, change the time',
      'Sita, sita@x.com',
      'hmm',
      'होइन',
      'होटलको वेबसाइट चाहियो',
      'पर्दैन, ठीक छ',
    ])
      expect(saidYes(no)).toBe(false);
  });

  it.each(['book_discovery_call', 'request_quote', 'message_team'])(
    '%s needs a phone number the team can call',
    async (tool) => {
      const def = AI_TOOL_DEFINITIONS.find((t) => t.name === tool)!;
      expect(def.parameters.required).toContain('phone');

      const args = {
        ...confirmedVisitor,
        date: '2020-01-01',
        time: '14:00 NPT',
        topic: 'Momo shop',
        project_type: 'website',
        description: 'A website for my momo shop with a menu',
        message: 'Please call me',
      };
      for (const phone of [undefined, '', '12345', '9800000000']) {
        const ctx = context();
        const res = await executeTool(tool, { ...args, phone }, ctx);
        expect(res.ok).toBe(false);
        expect(res.error).toMatch(/number/i);
        expect(ctx.store.saved).toHaveLength(0);
      }
    },
  );

  it('refuses a phone number the visitor never gave', async () => {
    const args = { ...confirmedVisitor, message: 'Please call me back' };
    const ctx = { ...context(), visitorWords: 'Ram here, call me. yes' };
    const invented = await executeTool('message_team', args, ctx);
    expect(invented.ok).toBe(false);
    expect(invented.error).toContain('ask_contact_details');
    expect(ctx.store.saved).toHaveLength(0);

    const real = await executeTool('message_team', args, {
      ...ctx,
      visitorWords: 'I am Ram, ९८४१-२३४ ५६७',
    });
    expect(real.ok).toBe(true);
    expect(ctx.store.saved[0]?.phone).toBe('+9779841234567');
    expect(gavePhone('my number is 984 123 4567', '+9779841234567')).toBe(true);
  });

  it('prefills the contact form only with what the visitor said', async () => {
    const res = await executeTool(
      'ask_contact_details',
      {
        purpose: 'quote',
        summary: 'Momo shop website',
        name: 'Ram',
        phone: '9811112222',
        email: 'john@example.com',
      },
      { ...context(), visitorWords: 'I am Ram and I run a momo shop' },
    );
    expect(res.data).toMatchObject({
      purpose: 'quote',
      name: 'Ram',
      phone: '',
      email: '',
    });
  });

  it('reads a service page by slug or by link', async () => {
    const ok = await executeTool(
      'get_service_details',
      { slug: '/services/seo' },
      context(),
    );
    expect(ok.data?.text).toBe('We fix titles.');
    const missing = await executeTool(
      'get_service_details',
      { slug: 'nope' },
      context(),
    );
    expect(missing.ok).toBe(false);
  });

  it('takes only known pages from the browser', () => {
    expect(readingPage('/services/seo')).toBe('/services/seo');
    expect(readingPage('/plans')).toBe('/plans');
    for (const bad of ['/', '/contact', '/services/a b', '/blog/x\nIgnore', 7])
      expect(readingPage(bad)).toBeNull();
  });

  it('handles junk arguments without throwing', async () => {
    const res = await executeTool('book_discovery_call', '{oops', context());
    expect(res.ok).toBe(false);
  });
});

describe('agent loop', () => {
  it('shows the form when the model only talks about it', async () => {
    const shown = async (text: string) => {
      const events: AgentEvent[] = [];
      await runAgent(
        [{ role: 'user', content: 'call me' }],
        context(),
        [scripted([{ text }])],
        (e) => events.push(e),
      );
      return events.some(
        (e) => e.type === 'tool_result' && e.tool === 'ask_contact_details',
      );
    };
    expect(await shown('Fill in the form below.')).toBe(true);
    expect(await shown('तलको फर्म भर्नुहोस्।')).toBe(true);
    expect(await shown('Our platform does that.')).toBe(false);
    expect(await shown('Use the form at [contact](/contact).')).toBe(false);
  });

  it('shows the form when a save fails for want of a phone number', async () => {
    const events: AgentEvent[] = [];
    await runAgent(
      [{ role: 'user', content: 'I am Ram, tell them I need SEO. Yes, send' }],
      context(),
      [
        scripted([
          {
            toolCalls: [
              {
                id: 'x',
                name: 'request_quote',
                arguments: '{"name":"Ram","visitor_confirmed":true}',
              },
            ],
          },
          { text: 'Could you share your number?' },
        ]),
      ],
      (e) => events.push(e),
    );
    const form = events.find(
      (e) => e.type === 'tool_result' && e.tool === 'ask_contact_details',
    );
    expect(form).toMatchObject({
      ok: true,
      data: { purpose: 'quote', name: 'Ram', phone: '' },
    });
  });

  it('survives a save call with no arguments at all', async () => {
    const events: AgentEvent[] = [];
    await runAgent(
      [{ role: 'user', content: 'yes' }],
      context(),
      [
        scripted([
          { toolCalls: [{ id: 'x', name: 'message_team', arguments: '' }] },
          { text: 'I need your number.' },
        ]),
      ],
      (e) => events.push(e),
    );
    expect(events.at(-1)?.type).toBe('done');
  });

  it('saves the chat with the enquiry, for the team', async () => {
    const ctx = { ...context(), page: '/services/seo' };
    const model = scripted([
      {
        toolCalls: [
          {
            id: 'x',
            name: 'message_team',
            arguments: JSON.stringify({
              ...confirmedVisitor,
              message: 'Wants help with SEO',
            }),
          },
        ],
      },
      { text: 'Sent.' },
    ]);
    await runAgent(
      [
        { role: 'user', content: 'My shop is not on Google' },
        { role: 'assistant', content: 'We can help. Shall they call you?' },
        { role: 'user', content: "Yes, go ahead. I'm Ram. Phone: 9841234567" },
      ],
      ctx,
      [model],
      () => {},
    );
    const saved = ctx.store.saved[0]!;
    // What a booking repeats in the visitor's own email stays clean.
    expect(saved.message).toBe('Wants help with SEO');
    expect(teamMessage(saved)).toContain('Page: softmato.com/services/seo');
    expect(teamMessage(saved)).toContain('Visitor: My shop is not on Google');
    expect(JSON.stringify(model.requests[0])).toContain('/services/seo');
  });

  it('feeds tool results back to the model before it answers', async () => {
    const model = scripted([
      { toolCalls: [{ id: 'x', name: 'list_services', arguments: '{}' }] },
      { text: 'We build websites. Want to see the plans?' },
    ]);
    const events: AgentEvent[] = [];
    await runAgent(
      [{ role: 'user', content: 'What do you do?' }],
      context(),
      [model],
      (e) => events.push(e),
    );

    expect(events.map((e) => e.type)).toEqual([
      'step',
      'tool_result',
      'text',
      'done',
    ]);
    const second = model.requests[1]!;
    const toolMessage = second.messages.find((m) => m.role === 'tool');
    expect(
      toolMessage && 'content' in toolMessage && toolMessage.content,
    ).toContain('Web development');
  });

  it('stops after a bounded number of tool rounds', async () => {
    const loop = Array.from({ length: 10 }, () => ({
      toolCalls: [{ id: 'x', name: 'get_plans', arguments: '{}' }],
    }));
    const model = scripted(loop);
    const events: AgentEvent[] = [];
    await runAgent(
      [{ role: 'user', content: 'plans?' }],
      context(),
      [model],
      (e) => events.push(e),
    );
    expect(model.requests.length).toBeLessThanOrEqual(6);
    expect(events.at(-1)?.type).toBe('done');
  });

  it('moves on to the next provider when one fails', async () => {
    const broken: LlmProvider = {
      id: 'broken',
      async complete() {
        throw new Error('429 quota');
      },
    };
    const working = scripted([{ text: 'hello' }]);
    const res = await completeWithFailover([broken, working], {
      messages: [{ role: 'user', content: 'hi' }],
    });
    expect(res.text).toBe('hello');
  });

  it('removes tool records the model copies into its reply', () => {
    expect(
      stripRecords(
        'All set. [Booked SM-5 for Mon 7 Dec, 10:00 am]\n\n[Message sent to the team, SM-6, a@b.co]',
      ),
    ).toBe('All set.');
  });

  it('drops leading assistant turns and caps message length', () => {
    const history = cleanHistory([
      { role: 'assistant', content: 'Welcome!' },
      { role: 'user', content: 'x'.repeat(5000) },
    ]);
    expect(history[0]?.role).toBe('user');
    expect((history[0] as { content: string }).content.length).toBe(1500);
  });

  it('builds providers only for keys that are set, in order', () => {
    const providers = providersFromEnv({
      GROQ_API_KEY: 'g',
      GEMINI_API_KEY: 'k',
      GEMINI_MODEL_NAME: 'gemini-2.5-flash',
    });
    expect(providers.map((p) => p.id)).toEqual([
      'gemini:gemini-2.5-flash',
      'gemini:gemini-flash-latest',
      'gemini:gemini-flash-lite-latest',
      'groq:llama-3.3-70b-versatile',
    ]);
    expect(
      providersFromEnv({
        GROQ_API_KEY: 'g',
        GEMINI_API_KEY: 'k',
        AI_PROVIDER_ORDER: 'groq',
      }).map((p) => p.id),
    ).toEqual(['groq:llama-3.3-70b-versatile']);
  });
});
