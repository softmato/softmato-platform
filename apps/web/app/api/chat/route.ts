import { runAgent, type AgentEvent, type ChatTurn } from '@/lib/ai/agent/run';
import { providersFromEnv } from '@/lib/ai/agent/llm';
import { databaseStore } from '@/lib/ai/agent/store';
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
 * Takes `{ messages: [{ role, content }] }` and answers with newline-delimited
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
  try {
    const body = (await req.json()) as { messages?: ChatTurn[] };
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
    allowWrite: () => allowBooking(caller),
    ipHash: caller,
    userAgent: req.headers.get('user-agent'),
  };

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: AgentEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

      try {
        await runAgent(turns, ctx, providersFromEnv(), emit);
      } catch (err) {
        console.error('[api/chat] assistant unavailable:', err);
        // No model could answer. Still give the visitor a way forward.
        const slots = await executeTool('get_available_slots', {}, ctx);
        emit({
          type: 'text',
          text: "Sorry, I can't answer properly right now. You can pick a call time below, or write to us on the [contact page](/contact) and the founders will reply.",
        });
        if (slots.ok) {
          emit({
            type: 'tool_result',
            tool: 'get_available_slots',
            ok: true,
            ...(slots.data ? { data: slots.data } : {}),
          });
        }
        emit({ type: 'done' });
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
