import { describe, expect, it } from 'vitest';

import {
  cacheable,
  createAnswerCache,
  normalizeQuestion,
  type Embedder,
} from '@/lib/ai/agent/answer-cache';
import type { AgentEvent } from '@/lib/ai/agent/run';

const servicesAnswer: AgentEvent[] = [
  { type: 'step', tool: 'list_services', label: 'Getting our services' },
  {
    type: 'tool_result',
    tool: 'list_services',
    ok: true,
    data: { services: [] },
  },
  { type: 'text', text: 'We build websites and apps.' },
  { type: 'done', provider: 'gemini:x' },
];

// Fake embeddings: questions about services point one way, apps another.
const embed: Embedder = async (text) =>
  text.includes('service')
    ? [1, 0.05, 0]
    : text.includes('app')
      ? [0, 1, 0]
      : [0, 0, 1];

describe('answer cache', () => {
  it('normalises case, punctuation and spaces', () => {
    expect(normalizeQuestion('  What SERVICES do you offer?? ')).toBe(
      'what services do you offer',
    );
  });

  it('only caches the first message, without personal details', () => {
    const cache = createAnswerCache({});
    expect(
      cache.questionFor([{ role: 'user', content: 'Your services?' }]),
    ).toBe('your services');
    expect(
      cache.questionFor([
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'Namaste' },
        { role: 'user', content: 'services?' },
      ]),
    ).toBeNull();
    expect(
      cache.questionFor([{ role: 'user', content: 'mail me at a@b.com' }]),
    ).toBeNull();
    expect(
      cache.questionFor([{ role: 'user', content: 'call 9801234567' }]),
    ).toBeNull();
  });

  it('keeps read-only answers and refuses bookings, slots and failures', () => {
    expect(cacheable(servicesAnswer)).toBe(true);
    expect(
      cacheable([
        { type: 'step', tool: 'get_available_slots', label: '' },
        { type: 'text', text: 'Here are times.' },
      ]),
    ).toBe(false);
    expect(
      cacheable([
        { type: 'tool_result', tool: 'book_discovery_call', ok: true },
        { type: 'text', text: 'Booked.' },
      ]),
    ).toBe(false);
    expect(
      cacheable([
        { type: 'tool_result', tool: 'get_plans', ok: false },
        { type: 'text', text: 'x' },
      ]),
    ).toBe(false);
    expect(
      cacheable([{ type: 'tool_result', tool: 'get_plans', ok: true }]),
    ).toBe(false);
  });

  it('answers the same question, and the same meaning, from the cache', async () => {
    const cache = createAnswerCache({ embed, similarity: 0.95 });
    expect(
      await cache.store('what services do you offer', servicesAnswer),
    ).toBe(true);

    const exact = await cache.lookup('what services do you offer');
    expect(exact?.how).toBe('exact');
    expect(exact?.events.some((e) => e.type === 'done')).toBe(false);

    const same = await cache.lookup('which services do you have');
    expect(same?.how).toBe('meaning');
    expect(same?.events).toHaveLength(3);

    expect(await cache.lookup('do you make mobile apps')).toBeNull();
  });

  it('works on exact text alone when there are no embeddings', async () => {
    const cache = createAnswerCache({ embed: null });
    await cache.store('your plans', servicesAnswer);
    expect((await cache.lookup('your plans'))?.how).toBe('exact');
    expect(await cache.lookup('show plans')).toBeNull();
  });

  it('forgets answers after the time limit', async () => {
    let t = 0;
    const cache = createAnswerCache({ ttlMs: 1_000, now: () => t });
    await cache.store('your plans', servicesAnswer);
    t = 2_000;
    expect(await cache.lookup('your plans')).toBeNull();
    expect(cache.size()).toBe(0);
  });
});
