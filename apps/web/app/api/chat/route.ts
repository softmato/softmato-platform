import { sharedAnswerCache } from '@/lib/ai/agent/answer-cache';
import { runAgent, type AgentEvent, type ChatTurn } from '@/lib/ai/agent/run';
import { providersFromEnv } from '@/lib/ai/agent/llm';
import { databaseStore } from '@/lib/ai/agent/store';
import { readingPage } from '@/lib/ai/agent/visitor';
import { cmsCatalog, executeTool, type ToolContext } from '@/lib/ai/tools';
import {
  allowBooking,
  allowTurn,
  callerAddress,
  hashAddress,
} from '@/lib/ai/chat-rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * The website assistant.
 *
 * Takes `{ messages: [{ role, content }], page }` and answers with newline-delimited
 * JSON events (see `AgentEvent`), so the widget can show each step as it
 * happens instead of a spinner followed by a wall of text.
 */
export async function POST(req: Request) {
  const caller = hashAddress(callerAddress(req));

  if (!allowTurn(caller)) {
    return ndjson([
      {
        type: 'text',
        text: "You're sending messages a bit fast. Give me a moment and try again.",
      },
      { type: 'done' },
    ]);
  }

  let turns: ChatTurn[];
  let page: string | null;
  try {
    const body = (await req.json()) as {
      messages?: ChatTurn[];
      page?: unknown;
    };
    page = readingPage(body.page);
    turns = Array.isArray(body.messages) ? body.messages : [];
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (turns.length === 0) {
    return Response.json({ error: 'messages is required' }, { status: 400 });
  }

  const ctx: ToolContext = {
    store: databaseStore(),
    catalog: cmsCatalog(),
    now: new Date(),
    page,
    allowWrite: () => allowBooking(caller),
    ipHash: caller,
    userAgent: req.headers.get('user-agent'),
  };

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: AgentEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

      // A first question asked before (in any words) is answered from the
      // cache instead of the model. See lib/ai/agent/answer-cache.ts.
      // Not while they read a particular page: "how much is this?" has a
      // different answer on each one.
      const cache = page ? null : sharedAnswerCache();
      const question = cache?.questionFor(turns) ?? null;

      try {
        if (cache && question) {
          const hit = await cache.lookup(question).catch(() => null);
          if (hit) {
            for (const event of hit.events) send(event);
            send({ type: 'done', provider: `cache:${hit.how}` });
            return;
          }
        }

        const seen: AgentEvent[] = [];
        const emit = (event: AgentEvent) => {
          seen.push(event);
          send(event);
        };
        await runAgent(turns, ctx, providersFromEnv(), emit);
        if (cache && question) {
          await cache.store(question, seen).catch((err: unknown) => {
            console.warn('[api/chat] answer cache store failed:', err);
          });
        }
      } catch (err) {
        console.error('[api/chat] assistant unavailable:', err);
        // No model could answer. Still give the visitor a way forward.
        const slots = await executeTool('get_available_slots', {}, ctx);
        send({
          type: 'text',
          text: "Sorry, I can't answer properly right now. You can pick a call time below, or write to us on the [contact page](/contact) and the founders will reply.",
        });
        if (slots.ok) {
          send({
            type: 'tool_result',
            tool: 'get_available_slots',
            ok: true,
            ...(slots.data ? { data: slots.data } : {}),
          });
        }
        send({ type: 'done' });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function ndjson(events: AgentEvent[]): Response {
  return new Response(events.map((e) => JSON.stringify(e)).join('\n') + '\n', {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  });
}
