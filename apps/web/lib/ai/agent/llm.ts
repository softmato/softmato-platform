/**
 * One way to talk to every model the assistant can use.
 *
 * Most providers we hold keys for speak the OpenAI chat-completions dialect
 * (Gemini, Groq, Cerebras, OpenRouter, Mistral, SambaNova, OpenAI), so they
 * share one client and differ only by base URL, key and model. Anthropic has
 * its own Messages API and gets a small adapter.
 *
 * Providers are tried in order. A provider that errors, rate-limits or times
 * out hands the same request to the next one, so a free-tier quota running
 * out on one key does not take the assistant down.
 */

export interface LlmToolCall {
  id: string;
  name: string;
  /** Raw JSON text, exactly as the model produced it. */
  arguments: string;
  /** The provider that produced the call. */
  origin?: string;
  /**
   * Provider-specific fields that must be sent back with the call, such as
   * Gemini's `extra_content.google.thought_signature`. Without it Gemini
   * rejects the next request with a 400.
   */
  extra?: Record<string, unknown>;
}

export type LlmMessage =
  | { role: 'system'; content: string }
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: LlmToolCall[] }
  | { role: 'tool'; tool_call_id: string; name: string; content: string };

export interface LlmTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface LlmRequest {
  messages: LlmMessage[];
  tools?: LlmTool[];
  /** Hard cap on the reply. Chat answers are short; this stops runaways. */
  maxTokens?: number;
}

export interface LlmResponse {
  text: string;
  toolCalls: LlmToolCall[];
  provider: string;
}

export interface LlmProvider {
  /** Short label for logs, e.g. `gemini:gemini-2.5-flash`. */
  id: string;
  complete(req: LlmRequest, signal: AbortSignal): Promise<LlmResponse>;
}

const REQUEST_TIMEOUT_MS = 25_000;

/**
 * Mistral only accepts tool-call ids of exactly nine letters and digits, and
 * Gemini sometimes returns none at all. Every id is replaced with one of our
 * own, so a conversation can move between providers mid-turn.
 */
export function freshToolCallId(): string {
  const alphabet =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 9; i += 1) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return id;
}

/* ------------------------------------------------------------------------ */
/* OpenAI-compatible providers                                              */
/* ------------------------------------------------------------------------ */

interface OpenAiCompatibleConfig {
  id: string;
  url: string;
  apiKey: string;
  model: string;
  extraHeaders?: Record<string, string>;
}

export function openAiCompatible(config: OpenAiCompatibleConfig): LlmProvider {
  return {
    id: config.id,
    async complete(req, signal) {
      const body: Record<string, unknown> = {
        model: config.model,
        messages: req.messages.map((m) => toOpenAiMessage(m, config.id)),
        max_tokens: req.maxTokens ?? 900,
        temperature: 0.4,
      };
      if (req.tools && req.tools.length > 0) {
        body.tools = req.tools.map((t) => ({
          type: 'function',
          function: {
            name: t.name,
            description: t.description,
            parameters: t.parameters,
          },
        }));
        body.tool_choice = 'auto';
      }

      const res = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
          ...config.extraHeaders,
        },
        body: JSON.stringify(body),
        signal,
      });

      if (!res.ok) {
        const detail = (await res.text()).slice(0, 400);
        throw new Error(`${config.id} ${res.status}: ${detail}`);
      }

      const json = (await res.json()) as {
        choices?: Array<{
          message?: {
            content?: string | null;
            tool_calls?: Array<{
              function?: { name?: string; arguments?: string | object };
              extra_content?: Record<string, unknown>;
            }>;
          };
        }>;
      };
      const message = json.choices?.[0]?.message;
      if (!message) throw new Error(`${config.id}: empty response`);

      const toolCalls: LlmToolCall[] = (message.tool_calls ?? [])
        .filter((c) => c.function?.name)
        .map((c) => ({
          id: freshToolCallId(),
          name: String(c.function?.name),
          arguments:
            typeof c.function?.arguments === 'string'
              ? c.function.arguments
              : JSON.stringify(c.function?.arguments ?? {}),
          origin: config.id,
          ...(c.extra_content ? { extra: c.extra_content } : {}),
        }));

      return {
        text: stripThinking(message.content ?? ''),
        toolCalls,
        provider: config.id,
      };
    },
  };
}

function toOpenAiMessage(
  m: LlmMessage,
  providerId: string,
): Record<string, unknown> {
  if (m.role === 'assistant') {
    return {
      role: 'assistant',
      content: m.content ?? '',
      ...(m.tool_calls && m.tool_calls.length > 0
        ? {
            tool_calls: m.tool_calls.map((c) => ({
              id: c.id,
              type: 'function',
              function: { name: c.name, arguments: c.arguments },
              ...extraFor(c, providerId),
            })),
          }
        : {}),
    };
  }
  if (m.role === 'tool') {
    return {
      role: 'tool',
      tool_call_id: m.tool_call_id,
      name: m.name,
      content: m.content,
    };
  }
  return { role: m.role, content: m.content };
}

/**
 * Send provider-specific fields back only to the provider that made them.
 * Gemini also needs a signature on calls another provider made; Google
 * documents this placeholder value for exactly that case.
 */
function extraFor(
  call: LlmToolCall,
  providerId: string,
): Record<string, unknown> {
  if (call.origin === providerId && call.extra) {
    return { extra_content: call.extra };
  }
  if (providerId.startsWith('gemini:')) {
    return {
      extra_content: {
        google: { thought_signature: 'skip_thought_signature_validator' },
      },
    };
  }
  return {};
}

/** Some open models leak `<think>…</think>` into the answer. */
function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}

/* ------------------------------------------------------------------------ */
/* Anthropic                                                                */
/* ------------------------------------------------------------------------ */

export function anthropic(apiKey: string, model: string): LlmProvider {
  const id = `anthropic:${model}`;
  return {
    id,
    async complete(req, signal) {
      const system = req.messages
        .filter((m) => m.role === 'system')
        .map((m) => m.content)
        .join('\n\n');

      type Block = Record<string, unknown>;
      const messages: Array<{ role: 'user' | 'assistant'; content: Block[] }> =
        [];
      const push = (role: 'user' | 'assistant', block: Block) => {
        const last = messages[messages.length - 1];
        if (last && last.role === role) last.content.push(block);
        else messages.push({ role, content: [block] });
      };

      for (const m of req.messages) {
        if (m.role === 'system') continue;
        if (m.role === 'user') push('user', { type: 'text', text: m.content });
        if (m.role === 'assistant') {
          if (m.content) push('assistant', { type: 'text', text: m.content });
          for (const c of m.tool_calls ?? []) {
            push('assistant', {
              type: 'tool_use',
              id: c.id,
              name: c.name,
              input: safeJson(c.arguments),
            });
          }
        }
        if (m.role === 'tool') {
          push('user', {
            type: 'tool_result',
            tool_use_id: m.tool_call_id,
            content: m.content,
          });
        }
      }

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          system,
          messages,
          max_tokens: req.maxTokens ?? 900,
          ...(req.tools && req.tools.length > 0
            ? {
                tools: req.tools.map((t) => ({
                  name: t.name,
                  description: t.description,
                  input_schema: t.parameters,
                })),
              }
            : {}),
        }),
        signal,
      });

      if (!res.ok) {
        const detail = (await res.text()).slice(0, 400);
        throw new Error(`${id} ${res.status}: ${detail}`);
      }

      const json = (await res.json()) as {
        content?: Array<{
          type: string;
          text?: string;
          name?: string;
          input?: unknown;
        }>;
      };

      let text = '';
      const toolCalls: LlmToolCall[] = [];
      for (const block of json.content ?? []) {
        if (block.type === 'text' && block.text) text += block.text;
        if (block.type === 'tool_use' && block.name) {
          toolCalls.push({
            id: freshToolCallId(),
            name: block.name,
            arguments: JSON.stringify(block.input ?? {}),
          });
        }
      }
      return { text: text.trim(), toolCalls, provider: id };
    },
  };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------------ */
/* Provider list from the environment                                       */
/* ------------------------------------------------------------------------ */

type Env = Record<string, string | undefined>;

/**
 * Every provider whose key is set, in the order they are tried.
 *
 * The default order puts models that are good at tool calling first.
 * `AI_PROVIDER_ORDER` (comma separated ids: anthropic, gemini, groq,
 * cerebras, openrouter, mistral, sambanova, openai) overrides it.
 */
export function providersFromEnv(env: Env = process.env): LlmProvider[] {
  const built: Record<string, LlmProvider | null> = {
    anthropic: env.ANTHROPIC_API_KEY
      ? anthropic(
          env.ANTHROPIC_API_KEY,
          env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        )
      : null,
    groq: env.GROQ_API_KEY
      ? openAiCompatible({
          id: `groq:${env.GROQ_DEFAULT_MODEL || 'llama-3.3-70b-versatile'}`,
          url: 'https://api.groq.com/openai/v1/chat/completions',
          apiKey: env.GROQ_API_KEY,
          model: env.GROQ_DEFAULT_MODEL || 'llama-3.3-70b-versatile',
        })
      : null,
    cerebras: env.CEREBRAS_API_KEY
      ? openAiCompatible({
          id: `cerebras:${env.CEREBRAS_MODEL || 'gpt-oss-120b'}`,
          url: 'https://api.cerebras.ai/v1/chat/completions',
          apiKey: env.CEREBRAS_API_KEY,
          model: env.CEREBRAS_MODEL || 'gpt-oss-120b',
        })
      : null,
    openrouter: env.OPENROUTER_API_KEY
      ? openAiCompatible({
          id: `openrouter:${env.OPENROUTER_CHAT_MODEL || env.OPENROUTER_REASONING_MODEL_NAME || 'meta-llama/llama-3.3-70b-instruct'}`,
          url: 'https://openrouter.ai/api/v1/chat/completions',
          apiKey: env.OPENROUTER_API_KEY,
          model:
            env.OPENROUTER_CHAT_MODEL ||
            env.OPENROUTER_REASONING_MODEL_NAME ||
            'meta-llama/llama-3.3-70b-instruct',
          extraHeaders: {
            'HTTP-Referer': 'https://softmato.com',
            'X-Title': 'Softmato website assistant',
          },
        })
      : null,
    mistral: env.MISTRAL_API_KEY
      ? openAiCompatible({
          id: `mistral:${env.MISTRAL_MODEL || 'mistral-small-latest'}`,
          url: 'https://api.mistral.ai/v1/chat/completions',
          apiKey: env.MISTRAL_API_KEY,
          model: env.MISTRAL_MODEL || 'mistral-small-latest',
        })
      : null,
    sambanova: env.SAMBANOVA_API_KEY
      ? openAiCompatible({
          id: `sambanova:${env.SAMBANOVA_MODEL || 'Meta-Llama-3.3-70B-Instruct'}`,
          url: 'https://api.sambanova.ai/v1/chat/completions',
          apiKey: env.SAMBANOVA_API_KEY,
          model: env.SAMBANOVA_MODEL || 'Meta-Llama-3.3-70B-Instruct',
        })
      : null,
    openai: env.OPENAI_API_KEY
      ? openAiCompatible({
          id: `openai:${env.OPENAI_MODEL || 'gpt-4o-mini'}`,
          url: `${env.OPENAI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`,
          apiKey: env.OPENAI_API_KEY,
          model: env.OPENAI_MODEL || 'gpt-4o-mini',
        })
      : null,
  };

  // Gemini gets one entry per model: each model has its own free-tier quota,
  // so when one is rate-limited or overloaded the next often still answers.
  const geminiKey = env.GEMINI_API_KEY || env.GOOGLE_GENERATIVE_AI_API_KEY;
  const geminiModels = [
    env.GEMINI_MODEL_NAME || 'gemini-flash-latest',
    ...(
      env.GEMINI_FALLBACK_MODELS ??
      'gemini-flash-latest,gemini-2.5-flash,gemini-flash-lite-latest'
    )
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean),
  ].filter((m, i, all) => all.indexOf(m) === i);
  const gemini = geminiKey
    ? geminiModels.map((model) =>
        openAiCompatible({
          id: `gemini:${model}`,
          url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
          apiKey: geminiKey,
          model,
        }),
      )
    : [];

  const defaultOrder = [
    'anthropic',
    'gemini',
    'groq',
    'cerebras',
    'openrouter',
    'mistral',
    'sambanova',
    'openai',
  ];
  const order = env.AI_PROVIDER_ORDER
    ? env.AI_PROVIDER_ORDER.split(',').map((s) => s.trim().toLowerCase())
    : defaultOrder;

  return order.flatMap((key) => {
    if (key === 'gemini') return gemini;
    const provider = built[key];
    return provider ? [provider] : [];
  });
}

/**
 * Asks each provider in turn until one answers.
 *
 * `preferred` is tried first when given: inside one chat turn the agent keeps
 * using the provider that answered the first step, so the reply does not
 * change voice halfway through.
 */
export async function completeWithFailover(
  providers: LlmProvider[],
  req: LlmRequest,
  preferred?: string,
): Promise<LlmResponse> {
  if (providers.length === 0) throw new NoProviderError();

  const ordered = preferred
    ? [
        ...providers.filter((p) => p.id === preferred),
        ...providers.filter((p) => p.id !== preferred),
      ]
    : providers;

  const errors: string[] = [];
  for (const provider of ordered) {
    try {
      try {
        return await provider.complete(
          req,
          AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        );
      } catch (err) {
        // "Overloaded" is usually over in a second; try once more first.
        if (!/ (500|502|503)\b/.test(String(err))) throw err;
        await new Promise((r) => setTimeout(r, 800));
        return await provider.complete(
          req,
          AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(message);
      console.warn(`[ai] ${provider.id} failed, trying the next one:`, message);
    }
  }
  throw new AllProvidersFailedError(errors);
}

export class NoProviderError extends Error {
  constructor() {
    super('No AI provider key is set');
  }
}

export class AllProvidersFailedError extends Error {
  constructor(public readonly errors: string[]) {
    super(`Every AI provider failed: ${errors.join(' | ')}`);
  }
}
