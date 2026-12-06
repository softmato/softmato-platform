'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  CalendarDays,
  ChevronRight,
  FileText,
  Layers,
  LayoutGrid,
  Mic,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import ThoughtLine from '@/components/react-bits/ThoughtLine/ThoughtLine';

import {
  joinText,
  useVoiceSupported,
} from '@/components/public/voice/use-voice-capture';

import { ChatCardView } from './chat-cards';
import { ChatVoiceBar } from './chat-voice';
import './mato-orb.css';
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

  // The page is blurred while the visitor talks to Mato. When a link in the
  // chat opens another page, the blur lifts so they can read that page with
  // the chat still open; it comes back as soon as they use the chat again.
  // "Using the chat" is remembered as the page it last happened on, so a
  // route change lifts the blur without an effect.
  const pathname = usePathname();
  const [chatPath, setChatPath] = useState(pathname);
  const peeking = open && pathname !== chatPath;
  const engage = () => setChatPath(pathname);
  const openChat = () => {
    setChatPath(pathname);
    setOpen(true);
  };

  // While blurred, the page should not scroll under the panel.
  const locked = open && !peeking;
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const { overflow, scrollbarGutter } = html.style;
    html.style.overflow = 'hidden';
    html.style.scrollbarGutter = 'stable';
    return () => {
      html.style.overflow = overflow;
      html.style.scrollbarGutter = scrollbarGutter;
    };
  }, [locked]);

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
          <motion.div
            key="backdrop"
            aria-hidden
            data-lenis-prevent
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: peeking ? 0 : 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className={`fixed inset-0 z-[69] bg-[color-mix(in_oklab,var(--ink)_18%,transparent)] backdrop-blur-[6px] ${peeking ? 'pointer-events-none' : ''}`}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.section
            key="panel"
            data-lenis-prevent
            role="dialog"
            aria-modal={!peeking}
            aria-label="Chat with Mato"
            onPointerDown={(e) => {
              // A link opens a page to read; anything else is using the chat.
              if (!(e.target as Element).closest('a')) engage();
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Escape' && e.key !== 'Tab') engage();
            }}
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, y: 40, scale: 0.86, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 24,
                    scale: 0.92,
                    filter: 'blur(6px)',
                    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] },
                  }
            }
            transition={
              reduce
                ? { duration: 0.15 }
                : {
                    type: 'spring',
                    stiffness: 380,
                    damping: 32,
                    mass: 0.9,
                    filter: { duration: 0.25, ease: 'easeOut' },
                    opacity: { duration: 0.2 },
                  }
            }
            style={{ transformOrigin: 'bottom right' }}
            className="fixed inset-x-2 top-2 bottom-2 z-[70] flex flex-col overflow-hidden rounded-[22px] border border-border bg-background text-foreground shadow-[0_24px_80px_rgba(6,20,15,0.22)] sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[420px]"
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
            onClick={openChat}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            aria-label="Chat with Mato, Softmato's assistant"
            className="fixed right-4 bottom-4 z-[70] flex items-center gap-2 rounded-full bg-ink py-1.5 pr-4 pl-1.5 text-[13.5px] font-medium text-white shadow-[0_12px_32px_rgba(4,18,13,0.28)] transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
          >
            {/* A flex box, so the orb sits on the pill's centre line rather than
                on the text baseline (an inline box adds space under it). */}
            <span className="relative flex">
              <MatoAvatar size="md" />
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-ink bg-glow" />
            </span>
            <span className="leading-none">Ask Mato</span>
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
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      <span className="relative">
        <MatoAvatar size="lg" />
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-background bg-glow" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-tight text-foreground">
          Mato
        </p>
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
    </div>
  );
}

/**
 * Mato's face: a glass orb (generated in Google Flow, public/chat/mato.webp).
 * While Mato is thinking it breathes and the light inside turns.
 */
export function MatoAvatar({
  size,
  thinking = false,
}: {
  size: 'sm' | 'md' | 'lg' | 'xl';
  thinking?: boolean;
}) {
  const px = { sm: 24, md: 32, lg: 40, xl: 52 }[size];
  return (
    <span
      aria-hidden
      className="mato-orb"
      style={{ '--orb-size': `${px}px` } as React.CSSProperties}
      {...(thinking ? { 'data-thinking': '' } : {})}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative image, sized by CSS */}
      <img
        src="/chat/mato.webp"
        alt=""
        width={px}
        height={px}
        draggable={false}
      />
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
    if (!el || !last) return;
    const answer = el.querySelector<HTMLElement>('[data-last-answer]');
    if (!working && answer && answer.offsetHeight > el.clientHeight * 0.8) {
      el.scrollTo({ top: answer.offsetTop - 12, behavior: 'smooth' });
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [signature, working, last]);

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
        <MatoAvatar size="sm" thinking={Boolean(message.working)} />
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
    <div className="flex min-h-full flex-col">
      <div className="pt-2">
        <MatoAvatar size="xl" />
        <p className="mt-4 text-[21px] font-semibold leading-tight tracking-tight">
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
      <div className="shrink-0 overflow-hidden rounded-2xl border border-border bg-card">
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
  const [listening, setListening] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const beforeVoice = useRef('');
  const voiceSupported = useVoiceSupported();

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

  const startVoice = () => {
    beforeVoice.current = text;
    setListening(true);
  };
  const endVoice = (keep: boolean) => {
    if (!keep) setText(beforeVoice.current);
    setListening(false);
    requestAnimationFrame(() => area.current?.focus());
  };

  return (
    <div className="border-t border-border bg-background px-3 pt-3 pb-2.5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`relative flex items-end gap-1.5 rounded-[18px] border bg-card py-1.5 pr-1.5 pl-3.5 transition-colors ${
          listening
            ? 'border-glow/60'
            : 'border-border focus-within:border-primary/50'
        }`}
      >
        {listening ? (
          <div
            ref={halo}
            aria-hidden
            className="pointer-events-none absolute -inset-px rounded-[18px] opacity-50 shadow-[0_0_0_4px_color-mix(in_oklab,var(--glow)_16%,transparent),0_10px_32px_-8px_color-mix(in_oklab,var(--glow)_55%,transparent)] transition-opacity duration-150"
          />
        ) : null}
        <textarea
          ref={area}
          rows={1}
          value={text}
          readOnly={listening}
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
          placeholder={listening ? 'Listening… speak now' : 'Message Mato…'}
          aria-label="Message"
          className="relative max-h-[120px] min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[14px] leading-snug outline-none placeholder:text-muted-foreground"
        />
        {!listening && voiceSupported && !busy ? (
          <button
            type="button"
            onClick={startVoice}
            aria-label="Speak your message"
            title="Speak your message"
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-primary"
          >
            <Mic className="size-[18px]" />
          </button>
        ) : null}
        {listening ? null : busy ? (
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
      <AnimatePresence initial={false}>
        {listening ? (
          <motion.div
            key="voice"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <ChatVoiceBar
              glow={halo}
              onText={(heard) => setText(joinText(beforeVoice.current, heard))}
              onDone={() => endVoice(true)}
              onCancel={() => endVoice(false)}
            />
          </motion.div>
        ) : (
          <motion.p
            key="note"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-center text-[11px] text-muted-foreground"
          >
            AI answers can be wrong. The founders confirm anything important by
            email.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
