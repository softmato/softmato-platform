import Link from 'next/link';
import {
  ArrowRight,
  Globe,
  MessagesSquare,
  MonitorSmartphone,
  Route,
  type LucideIcon,
} from 'lucide-react';

import { ToneReveal } from '@/components/motion/tone-reveal';
import { IconChip } from '@/components/portal/icon-chip';
import type { Tone } from '@/components/portal/tone';
import {
  PORTAL_HOST,
  PREVIEW_BADGE,
  PREVIEW_HEADING,
  PREVIEW_LEDE,
  PREVIEW_POINTS,
} from '@/lib/home/live-preview';

import { PreviewLaptop } from './preview-laptop';

const POINT_LOOK: Record<
  (typeof PREVIEW_POINTS)[number]['key'],
  { icon: LucideIcon; tone: Tone }
> = {
  preview: { icon: Globe, tone: 'emerald' },
  devices: { icon: MonitorSmartphone, tone: 'violet' },
  stages: { icon: Route, tone: 'sky' },
  thread: { icon: MessagesSquare, tone: 'amber' },
};

/**
 * The live-preview chapter: the header over a closed laptop that opens as the
 * reader scrolls, showing a project moving in the client portal
 * (`PreviewLaptop`), then what the portal holds and the two calls to action.
 *
 * The founder kept the header and the four points and asked, on 2026-12-06,
 * for the laptop film in place of the café site, which lagged and read as
 * generic, and for the live tracking to be the headline claim (`PREVIEW_BADGE`).
 * The four points float in round the laptop as it opens (founder, same day),
 * and sit under it on narrow screens where the laptop fills the width.
 */
export function PreviewSection() {
  const points = PREVIEW_POINTS.map((point) => {
    const look = POINT_LOOK[point.key];
    return (
      <li key={point.key} className="float-card p-4 sm:p-5">
        <IconChip icon={look.icon} tone={look.tone} size="md" solid />
        <p className="mt-3 text-[14px] font-semibold text-foreground sm:mt-4 sm:text-[15px]">
          {point.title}
        </p>
        <p className="mt-1 hidden text-sm leading-relaxed text-muted-foreground sm:block">
          {point.body}
        </p>
      </li>
    );
  });

  // Round the laptop the points float as notched cards, the icon sitting in
  // the notch (the founder's mask, 2026-12-06).
  const notes = PREVIEW_POINTS.map((point) => {
    const look = POINT_LOOK[point.key];
    return (
      <li key={point.key} className="laptop-note">
        <div className="laptop-note__card mask-inner-round">
          <b>{point.title}</b>
          <span>{point.body}</span>
        </div>
        <IconChip
          icon={look.icon}
          tone={look.tone}
          size="lg"
          solid
          className="laptop-note__icon"
        />
      </li>
    );
  });

  return (
    <section id="client-portal" className="stage pb-24 sm:pb-32">
      <PreviewLaptop
        head={
          <div className="mx-auto max-w-[44rem] text-center">
            <p className="eyebrow">Client portal · {PORTAL_HOST}</p>
            <ToneReveal
              sentence={PREVIEW_HEADING}
              className="headline mx-auto mt-6 max-w-[15ch] text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]"
            />
            <p className="mx-auto mt-6 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">
              {PREVIEW_LEDE}
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-[13px] font-semibold text-primary ring-1 ring-primary/25">
              <span className="size-1.5 rounded-full bg-primary" />
              {PREVIEW_BADGE}
            </p>
          </div>
        }
        floats={notes}
      />

      <div className="relative z-10 mx-auto -mt-[12svh] flex lg:mt-0 w-full max-w-6xl flex-col items-center px-6">
        {/* Below lg the laptop fills the width, so the points sit under it. */}
        <ul className="grid w-full max-w-5xl grid-cols-2 gap-3 text-left sm:gap-4 lg:hidden">
          {points}
        </ul>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-emerald-700/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Start a project
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/client-portal"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            See the portal demo
          </Link>
        </div>
      </div>
    </section>
  );
}
