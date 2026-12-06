'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  CalendarDays,
  ChevronRight,
  FileText,
  Layers,
  LayoutGrid,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import ThoughtLine from '@/components/react-bits/ThoughtLine/ThoughtLine';

import { ChatCardView } from './chat-cards';
import { ChatMarkdown } from './chat-markdown';
import { useChat, type UiMessage } from './use-chat';

const STARTERS = [
  {
    icon: CalendarDays,
    title: 'Book a call',
    hint: '15 minutes with the founders',
    prompt: 'I want to book a call with the founders.',
  },
  {
    icon: Layers,
    title: 'What you build',
    hint: 'Websites, apps, design, SEO',
    prompt: 'What services do you offer?',
  },
  {
    icon: LayoutGrid,
    title: 'Which plan fits me?',
    hint: 'Static, Advanced or Custom',
    prompt: 'Show me your plans. Which one fits me?',
  },
  {
    icon: FileText,
    title: 'Get a quote',
    hint: 'Tell us about your project',
    prompt: 'I want a quote for my project.',
  },
];

/**
 * The assistant on every public page: a launcher bottom-right and a chat
 * panel (a full-height sheet on phones).
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const chat = useChat();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.section
            key="panel"
            role="dialog"
            aria-label="Chat with Mato"
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className="fixed inset-x-2 top-2 bottom-2 z-[70] flex flex-col overflow-hidden rounded-[22px] border border-border bg-background text-foreground shadow-[0_24px_80px_rgba(6,20,15,0.18)] sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[420px]"
          >
            <PanelHeader
              onClose={() => setOpen(false)}
              onReset={chat.reset}
              canReset={chat.messages.length > 0}
            />
            <Conversation
              messages={chat.messages}
              busy={chat.busy}
              onSend={chat.send}
            />
            <Composer
              busy={chat.busy}
              onSend={chat.send}
              onStop={chat.stop}
              autoFocus
            />
          </motion.section>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {!open ? (
          <motion.button
            key="launcher"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            aria-label="Chat with Mato, Softmato's assistant"
            className="fixed right-4 bottom-4 z-[70] flex items-center gap-2.5 rounded-full bg-ink py-2.5 pr-5 pl-2.5 text-[14px] font-medium text-white shadow-[0_12px_32px_rgba(4,18,13,0.28)] transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
          >
            <span className="relative">
              <MatoAvatar size="md" />
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-ink bg-glow" />
            </span>
            Ask Mato
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function PanelHeader({
  onClose,
  onReset,
  canReset,
}: {
  onClose: () => void;
  onReset: () => void;
  canReset: boolean;
}) {
  return (
    <header className="flex items-center gap-3 border-b border-border px-4 py-3">
      <span className="relative">
        <MatoAvatar size="lg" />
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-background bg-glow" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-tight">Mato</p>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
          Softmato&apos;s AI assistant
        </p>
      </div>
      {canReset ? (
        <IconButton label="Start a new chat" onClick={onReset}>
          <RotateCcw className="size-4" />
        </IconButton>
      ) : null}
      <IconButton label="Close" onClick={onClose}>
        <X className="size-[18px]" />
      </IconButton>
    </header>
  );
}

/** Mato's mark: an "M" on the brand's deep green. */
export function MatoAvatar({ size }: { size: 'sm' | 'md' | 'lg' }) {
  const box =
    size === 'sm'
      ? 'size-6 text-[11px]'
      : size === 'md'
        ? 'size-8 text-[13px]'
        : 'size-10 text-[15px]';
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,var(--glow)_0%,var(--glow-deep)_55%,var(--ink)_100%)] font-semibold tracking-tight text-white ring-1 ring-white/10 ${box}`}
    >
      M
    </span>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
    >
      {children}
    </button>
  );
}

function Conversation({
  messages,
  busy,
  onSend,
}: {
  messages: UiMessage[];
  busy: boolean;
  onSend: (text: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  // Follow new content to the bottom while the answer comes in. Once it is
  // done, a long answer (a list of plans, say) is shown from its start, so
  // the visitor reads it top down instead of landing on its last line.
  const last = messages[messages.length - 1];
  const working = Boolean(last?.working);
  const signature = `${messages.length}:${last?.content.length ?? 0}:${last?.steps?.length ?? 0}:${last?.cards?.length ?? 0}:${working}`;
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const answer = el.querySelector<HTMLElement>('[data-last-answer]');
    if (!working && answer && answer.offsetHeight > el.clientHeight * 0.8) {
      el.scrollTo({ top: answer.offsetTop - 12, behavior: 'smooth' });
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [signature, working]);

  return (
    <div
      ref={scroller}
      data-lenis-prevent
      className="flex-1 overflow-y-auto overscroll-contain px-4 py-5"
    >
      {messages.length === 0 ? (
        <Welcome onSend={onSend} />
      ) : (
        <div className="space-y-5">
          {messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[18px] rounded-br-md bg-primary px-3.5 py-2 text-[14px] leading-relaxed text-primary-foreground">
                  {m.content}
                </p>
              </div>
            ) : (
              <AssistantMessage
                key={m.id}
                last={i === messages.length - 1}
                message={m}
                onSend={onSend}
                busy={busy}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}

function AssistantMessage({
  message,
  onSend,
  busy,
  last,
}: {
  last: boolean;
  message: UiMessage;
  onSend: (text: string) => void;
  busy: boolean;
}) {
  const steps = message.steps ?? [];
  const showThought = message.working || steps.length > 0;

  return (
    <div className="flex gap-2.5" {...(last ? { 'data-last-answer': '' } : {})}>
      <div className="pt-0.5">
        <MatoAvatar size="sm" />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        {showThought ? (
          <ThoughtLine
            working={Boolean(message.working)}
            {...(message.working ? {} : { elapsed: message.elapsed ?? 0 })}
            steps={steps}
            label={
              message.working
                ? (steps[steps.length - 1] ?? 'Thinking…')
                : 'Thinking…'
            }
            doneLabel={
              steps.length > 0
                ? `${steps.length} step${steps.length > 1 ? 's' : ''} in`
                : 'Answered in'
            }
            glyph="sparkle"
            fontSize={13}
            color="var(--muted-foreground)"
            glyphColor="var(--primary)"
            collapsible
            collapseOnSettle
            showTimer
          />
        ) : null}

        {message.content ? (
          <div className="text-[14px] leading-relaxed text-foreground/90">
            <ChatMarkdown text={message.content} />
          </div>
        ) : null}

        {(message.cards ?? []).map((card) => (
          <ChatCardView
            key={card.tool}
            card={card}
            onSend={onSend}
            disabled={busy}
          />
        ))}

        {last && !message.working ? (
          <FollowUps message={message} onSend={onSend} />
        ) : null}
      </div>
    </div>
  );
}

/**
 * One-tap next steps under the latest answer, chosen from what it showed.
 * Nothing is offered under a slot picker or a confirmation: the next step
 * there is already on the card.
 */
function FollowUps({
  message,
  onSend,
}: {
  message: UiMessage;
  onSend: (text: string) => void;
}) {
  const tools = new Set((message.cards ?? []).map((c) => c.tool));
  if (
    tools.has('get_available_slots') ||
    tools.has('book_discovery_call') ||
    tools.has('request_quote') ||
    tools.has('message_team')
  ) {
    return null;
  }

  const options: Array<[string, string]> = [];
  if (!tools.has('get_plans'))
    options.push(['See the plans', 'Show me your plans.']);
  options.push(['Book a call', 'I want to book a call with the founders.']);
  options.push(['Get a quote', 'I want a quote for my project.']);
  if (tools.has('get_plans') || tools.has('list_services'))
    options.push([
      'Talk to a person',
      'I want to talk to a person from the team.',
    ]);

  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {options.slice(0, 3).map(([label, prompt]) => (
        <button
          key={label}
          type="button"
          onClick={() => onSend(prompt)}
          className="rounded-full border border-border bg-background px-3 py-1.5 text-[12.5px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Welcome({ onSend }: { onSend: (text: string) => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="pt-2">
        <MatoAvatar size="md" />
        <p className="mt-3.5 text-[21px] font-semibold leading-tight tracking-tight">
          Namaste, I&apos;m Mato.
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Softmato&apos;s AI assistant. I can tell you what we build and which
          plan fits, book a 15-minute call with the founders, or send them your
          project for a quote.
        </p>
      </div>
      <p className="mt-6 mb-2 text-[12px] font-medium text-muted-foreground">
        Start with
      </p>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {STARTERS.map(({ icon: Icon, title, hint, prompt }, i) => (
          <button
            key={title}
            type="button"
            onClick={() => onSend(prompt)}
            className={`group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-surface ${i > 0 ? 'border-t border-border' : ''}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface text-primary transition-colors group-hover:bg-background">
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-semibold leading-snug">
                {title}
              </span>
              <span className="block truncate text-[12px] leading-snug text-muted-foreground">
                {hint}
              </span>
            </span>
            <ChevronRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function Composer({
  busy,
  onSend,
  onStop,
  autoFocus,
}: {
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus && window.matchMedia('(min-width: 640px)').matches) {
      area.current?.focus();
    }
  }, [autoFocus]);

  // Grow with the text, up to about five lines.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const submit = () => {
    if (!text.trim() || busy) return;
    onSend(text);
    setText('');
  };

  return (
    <div className="border-t border-border bg-background px-3 pt-3 pb-2.5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 rounded-[18px] border border-border bg-card py-1.5 pr-1.5 pl-3.5 transition-colors focus-within:border-primary/50"
      >
        <textarea
          ref={area}
          rows={1}
          value={text}
          maxLength={1500}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Message Mato…"
          aria-label="Message"
          className="max-h-[120px] min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[14px] leading-snug outline-none placeholder:text-muted-foreground"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-35"
          >
            <ArrowUp className="size-[18px]" />
          </button>
        )}
      </form>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        AI answers can be wrong. The founders confirm anything important by
        email.
      </p>
    </div>
  );
}
