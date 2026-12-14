'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

import { heroDone } from '@/components/public/home/hero-start';
import { HERO } from '@/components/public/home/hero-timing';
import { useScrolled } from '@/components/public/use-scrolled';

import { MatoAvatar } from './chat-widget';

/** Scrolled this far, the launcher tucks into the right edge. */
const DOCK_AFTER = 80;

/**
 * The floating "Ask Mato" button.
 *
 * **Arrival.** On a fresh load of the home page it waits for the hero
 * (`HERO.launcher`) and slides in from the right edge; anywhere else it comes
 * straight in. Only the first mount is delayed — closing the chat remounts it,
 * and that one should be quick.
 *
 * **Docked.** After a little scroll it tucks flush against the right edge as
 * just the orb on a faint ground. Pointing at it (or focusing it) slides the
 * label back out to the left and brings the solid ground up, with the same
 * easing both ways. Back at the top of the page it is the full pill again.
 * The label's width is animated with a `0fr -> 1fr` grid track, so it opens to
 * its real width without measuring anything.
 */
export function ChatLauncher({ onOpen }: { onOpen: () => void }) {
  const reduce = useReducedMotion();
  const docked = useScrolled(DOCK_AFTER);
  const [engaged, setEngaged] = useState(false);
  const [intro, setIntro] = useState(() => !heroDone());

  const compact = docked && !engaged;

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      data-docked={docked ? '' : undefined}
      data-compact={compact ? '' : undefined}
      initial={{ opacity: 0, x: 72 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={
        reduce
          ? { duration: 0.15, x: { duration: 0 } }
          : {
              duration: 0.9,
              delay: intro ? HERO.launcher : 0,
              ease: [0.16, 1, 0.3, 1],
              opacity: { duration: 0.5, delay: intro ? HERO.launcher : 0 },
            }
      }
      onAnimationComplete={() => setIntro(false)}
      aria-label="Chat with Mato, Softmato's assistant"
      className={[
        'group fixed right-4 bottom-4 z-[70] flex items-center rounded-full bg-ink py-1.5 pr-4 pl-1.5 text-[13.5px] font-medium text-white',
        'shadow-[0_12px_32px_rgba(4,18,13,0.28)] hover:-translate-y-0.5 sm:right-6 sm:bottom-6',
        /* One easing for every part of the dock, in and out. */
        'transition-[translate,padding,background-color,border-radius,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        /* Docked: flush to the edge (the offset above), square on that side. */
        'data-[docked]:translate-x-4 data-[docked]:rounded-r-none sm:data-[docked]:translate-x-6',
        /* Docked and not pointed at: just the orb, on a faint ground. */
        'data-[compact]:bg-ink/55 data-[compact]:pr-1.5 data-[compact]:shadow-[0_6px_18px_rgba(4,18,13,0.14)] data-[compact]:backdrop-blur-md',
      ].join(' ')}
    >
      {/* A flex box, so the orb sits on the pill's centre line rather than
          on the text baseline (an inline box adds space under it). */}
      <span className="relative flex">
        <MatoAvatar size="md" />
        <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-ink bg-glow" />
      </span>

      <span className="grid grid-cols-[1fr] transition-[grid-template-columns,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[compact]:grid-cols-[0fr] group-data-[compact]:opacity-0 motion-reduce:transition-none">
        <span className="min-w-0 overflow-hidden whitespace-nowrap leading-none">
          <span className="block pl-2">Ask Mato</span>
        </span>
      </span>
    </motion.button>
  );
}
