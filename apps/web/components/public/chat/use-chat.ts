'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Chat state for the website assistant: the messages, sending, and reading
 * the event stream from /api/chat.
 */

export interface ChatCard {
  tool: string;
  ok: boolean;
  data?: Record<string, unknown>;
}

export interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  /** Assistant only: what it did on the way to the answer. */
  steps?: string[];
  cards?: ChatCard[];
  working?: boolean;
  /** Seconds the answer took, frozen once done. */
  elapsed?: number;
}

type ServerEvent =
  | { type: 'step'; tool: string; label: string }
  | {
      type: 'tool_result';
      tool: string;
      ok: boolean;
      data?: Record<string, unknown>;
    }
  | { type: 'text'; text: string }
  | { type: 'error'; message: string }
  | { type: 'done'; provider?: string };

const STORAGE_KEY = 'softmato-chat-v2';
const SESSION_STAMP = Date.now();
let seq = 0;
const nextId = (p: string) => `${p}-${SESSION_STAMP}-${(seq += 1)}`;

/** A card is worth drawing when it carries something to show. */
function cardFor(event: Extract<ServerEvent, { type: 'tool_result' }>) {
  if (event.tool === 'search_knowledge') return null;
  if (event.tool === 'get_available_slots' && event.data?.purpose === 'check')
    return null;
  if (!event.ok && !Array.isArray(event.data?.slots)) return null;
  return {
    tool: event.tool,
    ok: event.ok,
    ...(event.data ? { data: event.data } : {}),
  };
}

/**
 * The model only sees text from earlier turns, so what a tool actually did
 * (a booking, a sent quote) is added as a bracketed record. Without it the
 * model cannot tell a call was already booked and may book another.
 */
function withRecord(m: UiMessage): string {
  if (m.role !== 'assistant') return m.content;
  const records = (m.cards ?? [])
    .filter((c) => c.ok && c.data?.reference)
    .map((c) => {
      const d = c.data ?? {};
      if (c.tool === 'book_discovery_call')
        return `Booked ${String(d.reference)} for ${String(d.when)}, ${String(d.email)}`;
      if (c.tool === 'request_quote')
        return `Quote request sent, ${String(d.reference)}, ${String(d.email)}`;
      return `Message sent to the team, ${String(d.reference)}, ${String(d.email)}`;
    });
  return records.length ? `${m.content}\n\n[${records.join('; ')}]` : m.content;
}

export function useChat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const loaded = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // Restore the last conversation, so a page change does not wipe it.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as UiMessage[];
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage once on mount
        setMessages(saved.map((m) => ({ ...m, working: false })));
      }
    } catch {
      // A broken saved chat is simply forgotten.
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || busy) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Storage full or blocked: the chat still works, it just won't persist.
    }
  }, [messages, busy]);

  const patch = useCallback(
    (id: string, update: (m: UiMessage) => UiMessage) =>
      setMessages((all) => all.map((m) => (m.id === id ? update(m) : m))),
    [],
  );

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || busy) return;

      const user: UiMessage = { id: nextId('u'), role: 'user', content };
      const reply: UiMessage = {
        id: nextId('a'),
        role: 'assistant',
        content: '',
        steps: [],
        cards: [],
        working: true,
      };
      const history = [...messages, user]
        .filter((m) => m.content)
        .map((m) => ({ role: m.role, content: withRecord(m) }));

      setMessages((all) => [...all, user, reply]);
      setBusy(true);
      const started = performance.now();
      const controller = new AbortController();
      abortRef.current = controller;

      const finish = (extra?: Partial<UiMessage>) =>
        patch(reply.id, (m) => ({
          ...m,
          ...extra,
          working: false,
          elapsed: Math.round((performance.now() - started) / 100) / 10,
        }));

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: history,
            page: window.location.pathname,
          }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line) as ServerEvent;
            if (event.type === 'step') {
              patch(reply.id, (m) => ({
                ...m,
                steps: [...(m.steps ?? []), event.label],
              }));
            } else if (event.type === 'tool_result') {
              const card = cardFor(event);
              if (card) {
                patch(reply.id, (m) => ({
                  ...m,
                  // One card per kind: the latest result replaces an older one.
                  cards: [
                    ...(m.cards ?? []).filter(
                      (c) =>
                        c.tool !== card.tool &&
                        // Once booked, the slot picker has done its job.
                        !(
                          card.ok &&
                          card.tool === 'book_discovery_call' &&
                          c.tool === 'get_available_slots'
                        ) &&
                        // Once saved, so has the contact form.
                        !(
                          card.data?.reference &&
                          c.tool === 'ask_contact_details'
                        ),
                    ),
                    card,
                  ],
                }));
              }
            } else if (event.type === 'text') {
              patch(reply.id, (m) => ({ ...m, content: event.text }));
            }
          }
        }
        finish();
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          finish({ content: 'Stopped.' });
        } else {
          finish({
            content:
              "Sorry, I couldn't reach the server. Check your connection and try again, or use the [contact page](/contact).",
          });
        }
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [busy, messages, patch],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to clear.
    }
  }, []);

  return { messages, busy, send, stop, reset };
}
