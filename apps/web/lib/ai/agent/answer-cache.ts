/**
 * Answer cache for the chat assistant.
 *
 * Many visitors open with the same few questions ("what do you build?",
 * "which plan fits me?"). Those answers come only from read-only tools whose
 * data rarely changes, so asking the model again each time just costs quota
 * and a few seconds. This cache keeps such answers and replays them, tool
 * cards included, when the same question comes again, even in other words.
 *
 * "Same question" is checked two ways:
 *   1. Exact text after light normalising (case, punctuation, spaces). Free.
 *   2. Same meaning: the question is embedded with Gemini's embedding model
 *      (task type SEMANTIC_SIMILARITY) and compared by cosine similarity.
 *      Measured 2026-12-06: paraphrases scored 0.95 to 0.98, while close but
 *      different asks ("do you build mobile apps?" vs "...websites?") scored
 *      about 0.89, so the default bar is 0.945.
 *
 * What is cached, on purpose kept narrow:
 *   - only the visitor's first message (later answers depend on the chat),
 *   - only answers that used read-only tools (services, plans, products,
 *     notes), never call times, bookings, quotes or messages,
 *   - never a question carrying an email or a phone number.
 *
 * The cache lives in the server's memory, so each server instance keeps its
 * own copy and it empties on restart. Entries expire after
 * `AI_CACHE_TTL_MINUTES` (default 360) so CMS edits show up. Set
 * `AI_CACHE=off` to turn it off.
 */

import type { AgentEvent, ChatTurn } from './run';

/** Tools whose answers are the same for every visitor for a while. */
export const CACHEABLE_TOOLS = new Set([
  'search_knowledge',
  'list_services',
  'get_service_details',
  'get_plans',
  'list_products',
]);

const MAX_ENTRIES = 400;
const MAX_QUESTION_CHARS = 300;
const DEFAULT_TTL_MINUTES = 360;
const DEFAULT_SIMILARITY = 0.945;
const EMBED_DIMENSIONS = 768;
const EMBED_TIMEOUT_MS = 3_000;

export type Embedder = (text: string) => Promise<number[] | null>;

interface Entry {
  key: string;
  vector: number[] | null;
  events: AgentEvent[];
  storedAt: number;
}

export interface CacheHit {
  events: AgentEvent[];
  how: 'exact' | 'meaning';
  score: number;
}

export interface AnswerCache {
  /** The question to cache under, or null when this chat can't use the cache. */
  questionFor(turns: ChatTurn[]): string | null;
  lookup(question: string): Promise<CacheHit | null>;
  /** Keep an answer if every event in it is safe to replay to anyone. */
  store(question: string, events: AgentEvent[]): Promise<boolean>;
  size(): number;
}

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PERSONAL = /@|\d[\d\s-]{6,}\d/;

export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length && i < b.length; i += 1) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/** Only answers built from read-only tools, with a real reply, are kept. */
export function cacheable(events: AgentEvent[]): boolean {
  let text = false;
  for (const e of events) {
    if (e.type === 'error') return false;
    if (
      (e.type === 'step' || e.type === 'tool_result') &&
      !CACHEABLE_TOOLS.has(e.tool)
    ) {
      return false;
    }
    if (e.type === 'tool_result' && !e.ok) return false;
    if (e.type === 'text' && e.text.trim()) text = true;
  }
  return text;
}

export function createAnswerCache(options: {
  embed?: Embedder | null;
  ttlMs?: number;
  similarity?: number;
  now?: () => number;
}): AnswerCache {
  const entries = new Map<string, Entry>();
  const embed = options.embed ?? null;
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MINUTES * 60_000;
  const bar = options.similarity ?? DEFAULT_SIMILARITY;
  const now = options.now ?? Date.now;
  // The same question is often embedded twice (lookup, then store).
  const vectors = new Map<string, Promise<number[] | null>>();

  const vectorFor = (key: string): Promise<number[] | null> => {
    if (!embed) return Promise.resolve(null);
    let v = vectors.get(key);
    if (!v) {
      v = embed(key).catch(() => null);
      vectors.set(key, v);
      if (vectors.size > 50)
        vectors.delete(vectors.keys().next().value as string);
    }
    return v;
  };

  const prune = () => {
    const cutoff = now() - ttlMs;
    for (const [k, e] of entries) if (e.storedAt < cutoff) entries.delete(k);
  };

  return {
    questionFor(turns) {
      const users = turns.filter((t) => t.role === 'user');
      if (users.length !== 1) return null;
      const text = users[0]?.content ?? '';
      if (
        !text.trim() ||
        text.length > MAX_QUESTION_CHARS ||
        PERSONAL.test(text)
      ) {
        return null;
      }
      const key = normalizeQuestion(text);
      return key.length >= 2 ? key : null;
    },

    async lookup(question) {
      prune();
      const exact = entries.get(question);
      if (exact) {
        // Refresh its place so popular answers stay.
        entries.delete(question);
        entries.set(question, exact);
        return { events: exact.events, how: 'exact', score: 1 };
      }
      if (!embed || entries.size === 0) return null;
      const v = await vectorFor(question);
      if (!v) return null;
      let best: Entry | null = null;
      let score = 0;
      for (const e of entries.values()) {
        if (!e.vector) continue;
        const s = cosine(v, e.vector);
        if (s > score) {
          score = s;
          best = e;
        }
      }
      return best && score >= bar
        ? { events: best.events, how: 'meaning', score }
        : null;
    },

    async store(question, events) {
      if (!cacheable(events)) return false;
      const kept = events.filter((e) => e.type !== 'done');
      const vector = await vectorFor(question);
      entries.delete(question);
      entries.set(question, {
        key: question,
        vector,
        events: kept,
        storedAt: now(),
      });
      while (entries.size > MAX_ENTRIES) {
        entries.delete(entries.keys().next().value as string);
      }
      return true;
    },

    size: () => entries.size,
  };
}

/** Gemini embeddings, or null when there is no Gemini key. */
export function geminiEmbedder(
  env: Record<string, string | undefined>,
): Embedder | null {
  const key = env.GEMINI_API_KEY || env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) return null;
  const model = env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
  return async (text) => {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          content: { parts: [{ text }] },
          taskType: 'SEMANTIC_SIMILARITY',
          outputDimensionality: EMBED_DIMENSIONS,
        }),
        signal: AbortSignal.timeout(EMBED_TIMEOUT_MS),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { embedding?: { values?: number[] } };
    return json.embedding?.values ?? null;
  };
}

let shared: AnswerCache | null | undefined;

/** The process-wide cache the chat route uses (null when turned off). */
export function sharedAnswerCache(
  env: Record<string, string | undefined> = process.env,
): AnswerCache | null {
  if (shared !== undefined) return shared;
  if ((env.AI_CACHE ?? '').toLowerCase() === 'off') {
    shared = null;
    return shared;
  }
  const ttl = Number(env.AI_CACHE_TTL_MINUTES);
  const similarity = Number(env.AI_CACHE_SIMILARITY);
  shared = createAnswerCache({
    embed: geminiEmbedder(env),
    ttlMs:
      (Number.isFinite(ttl) && ttl > 0 ? ttl : DEFAULT_TTL_MINUTES) * 60_000,
    ...(Number.isFinite(similarity) && similarity > 0 && similarity <= 1
      ? { similarity }
      : {}),
  });
  return shared;
}
