'use client';

import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';

import {
  useVoiceCapture,
  type VoiceLang,
} from '@/components/public/voice/use-voice-capture';
import { VoiceWave } from '@/components/public/voice/voice-wave';
import '@/components/public/voice/voice.css';

/**
 * Voice input inside the chat box: the same browser speech recognition and
 * live waveform as the contact page, without the full-screen overlay. The
 * words type themselves into the message box while the bar below listens;
 * Done keeps them there to edit or send, the cross puts the box back.
 */
export function ChatVoiceBar({
  onText,
  onDone,
  onCancel,
  glow,
}: {
  onText: (heard: string) => void;
  onDone: () => void;
  onCancel: () => void;
  /** The element whose glow follows the microphone. */
  glow: React.RefObject<HTMLElement | null>;
}) {
  const [lang, setLang] = useState<VoiceLang>('en-IN');
  const { status, analyser } = useVoiceCapture(lang, onText);
  const fallbackGlow = useRef<HTMLElement | null>(null);

  const trouble =
    status === 'blocked'
      ? 'Microphone blocked. Allow it from the address bar, or type instead.'
      : status === 'failed'
        ? 'Voice input stopped. Check your connection, or type instead.'
        : null;

  return (
    <div
      className="mt-2 flex items-center gap-2"
      role="group"
      aria-label="Voice input"
    >
      <div className="flex shrink-0 rounded-full bg-surface p-0.5 text-[11.5px] font-medium">
        {(
          [
            ['en-IN', 'EN'],
            ['ne-NP', 'ने'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setLang(value)}
            aria-pressed={lang === value}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              lang === value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {trouble ? (
        <p className="min-w-0 flex-1 text-[12px] leading-snug text-muted-foreground">
          {trouble}
        </p>
      ) : (
        <div className="flex h-7 min-w-0 flex-1 items-center" aria-hidden>
          <VoiceWave analyser={analyser} glow={glow ?? fallbackGlow} />
        </div>
      )}

      <span className="sr-only" role="status">
        {status === 'listening'
          ? 'Listening'
          : status === 'starting'
            ? 'Starting the microphone'
            : (trouble ?? '')}
      </span>

      <button
        type="button"
        onClick={onCancel}
        aria-label="Cancel voice input"
        className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
      >
        <X className="size-4" />
      </button>
      <button
        type="button"
        onClick={onDone}
        aria-label="Done"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95"
      >
        <Check className="size-[18px]" />
      </button>
    </div>
  );
}
