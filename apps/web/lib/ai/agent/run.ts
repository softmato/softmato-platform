/**
 * The agent loop behind the chat widget.
 *
 * The old route called the model once and pasted canned text under any tool
 * results, so the model never saw what its tools returned and could not
 * react to them (a taken slot, a missing email). Here the model calls tools,
 * reads the results and keeps going until it writes an answer, up to
 * `MAX_STEPS` rounds.
 *
 * Progress is reported as events so the widget can show what the assistant
 * is doing ("Checking open times…") and draw cards from tool results.
 */

import { buildSystemPrompt } from '../system-prompt';
import { AI_TOOL_DEFINITIONS, executeTool, type ToolContext } from '../tools';
import { completeWithFailover, type LlmMessage, type LlmProvider } from './llm';
import { chatTranscript, visitorWords } from './visitor';

export type AgentEvent =
  | { type: 'step'; tool: string; label: string }
  | {
      type: 'tool_result';
      tool: string;
      ok: boolean;
      data?: Record<string, unknown>;
    }
  | { type: 'text'; text: string }
  | { type: 'error'; message: string }
  | { type: 'done'; provider?: string | undefined };

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const MAX_STEPS = 6;
const MAX_HISTORY = 16;
export const MAX_MESSAGE_CHARS = 1_500;

/** What the widget shows while a tool runs. */
export const STEP_LABELS: Record<string, string> = {
  search_knowledge: 'Looking through our notes',
  list_services: 'Getting our services',
  get_service_details: 'Reading the service page',
  get_plans: 'Getting the plans',
  list_products: 'Getting our products',
  get_available_slots: 'Checking open call times',
  ask_contact_details: 'Getting a short form ready',
  book_discovery_call: 'Booking your call',
  request_quote: 'Sending your project to the founders',
  message_team: 'Passing your message to the team',
};

const FORM_PURPOSE: Record<string, string> = {
  book_discovery_call: 'booking',
  request_quote: 'quote',
  message_team: 'message',
};

/** Keep the last few turns, trimmed, alternating cleanly. */
export function cleanHistory(turns: ChatTurn[]): LlmMessage[] {
  const cleaned = turns
    .filter(
      (t) =>
        (t.role === 'user' || t.role === 'assistant') &&
        typeof t.content === 'string' &&
        t.content.trim(),
    )
    .slice(-MAX_HISTORY)
    .map((t) => ({
      role: t.role,
      content: t.content.trim().slice(0, MAX_MESSAGE_CHARS),
    })) as LlmMessage[];

  // Models expect the conversation to open with the visitor.
  while (cleaned.length > 0 && cleaned[0]?.role !== 'user') cleaned.shift();
  return cleaned;
}

export async function runAgent(
  turns: ChatTurn[],
  ctx: ToolContext,
  providers: LlmProvider[],
  emit: (event: AgentEvent) => void,
): Promise<void> {
  const history = cleanHistory(turns);
  const messages: LlmMessage[] = [
    { role: 'system', content: buildSystemPrompt(ctx.now, ctx.page) },
    ...history,
  ];
  const lastUser = [...history].reverse().find((m) => m.role === 'user');
  const toolCtx: ToolContext = {
    ...ctx,
    lastUserMessage: lastUser && 'content' in lastUser ? lastUser.content : '',
    visitorWords: visitorWords(turns),
    transcript: chatTranscript(turns),
  };

  let provider: string | undefined;
  let formShown = false;
  /** Details to start the form with, once a save failed for want of a phone. */
  let formNeeded: Record<string, unknown> | null = null;

  for (let step = 0; step < MAX_STEPS; step += 1) {
    const last = step === MAX_STEPS - 1;
    const res = await completeWithFailover(
      providers,
      { messages, ...(last ? {} : { tools: AI_TOOL_DEFINITIONS }) },
      provider,
    );
    provider = res.provider;

    if (res.toolCalls.length === 0) {
      const text = stripRecords(res.text) || fallbackText();
      emit({ type: 'text', text });
      // Models sometimes say "fill in the form below" without calling the
      // tool that draws it, or ask for a missing number in words. Either way
      // the visitor gets the form.
      if (!formShown && (formNeeded || promisesForm(text))) {
        const form = await executeTool(
          'ask_contact_details',
          formNeeded ?? {},
          toolCtx,
        );
        emit({ type: 'tool_result', ...form });
      }
      emit({ type: 'done', provider });
      return;
    }

    messages.push({
      role: 'assistant',
      content: res.text || null,
      tool_calls: res.toolCalls,
    });

    for (const call of res.toolCalls) {
      emit({
        type: 'step',
        tool: call.name,
        label: STEP_LABELS[call.name] ?? 'Working on it',
      });
      const result = await executeTool(call.name, call.arguments, toolCtx);
      // Drawn, or already filled in and saved.
      if (call.name === 'ask_contact_details' || result.data?.reference) {
        formShown = true;
      } else if (result.error?.includes('ask_contact_details')) {
        formNeeded = {
          ...(JSON.parse(call.arguments.trim() || '{}') as object),
          purpose: FORM_PURPOSE[call.name],
        };
      }
      emit({
        type: 'tool_result',
        tool: call.name,
        ok: result.ok,
        ...(result.data ? { data: result.data } : {}),
      });
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        name: call.name,
        content: JSON.stringify(
          result.ok
            ? { ok: true, ...result.data }
            : { ok: false, error: result.error },
        ),
      });
    }
  }

  emit({ type: 'text', text: fallbackText() });
  emit({ type: 'done', provider });
}

/** Does this reply point at the contact form (not the one on /contact)? */
export function promisesForm(text: string): boolean {
  return (
    /\bform\b|फर्म|फारम|फाराम/i.test(text) &&
    !/\/contact|contact (form|page)/i.test(text)
  );
}

/** Models sometimes copy the bracketed tool records; those are ours to write. */
export function stripRecords(text: string): string {
  return text
    .replace(/[ \t]*\[(Booked|Quote request sent|Message sent)[^\]\n]*\]/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function fallbackText(): string {
  return 'Sorry, I lost my train of thought there. Could you say that again?';
}
