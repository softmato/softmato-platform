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
  PREVIEW_HEADING,
  PREVIEW_LEDE,
  PREVIEW_POINTS,
} from '@/lib/home/live-preview';

import { PreviewExpand } from './preview-expand';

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
 * The live-preview chapter: the header, then a client's site in a small
 * window over green light that opens to fill the screen as the reader
 * scrolls (`PreviewExpand`), with what the portal holds rising over it once
 * it is open. The one chapter shaped as a product shot.
 *
 * Until 2026-12-05 the header sat over an editor-and-browser build
 * (`LiveBuild`); the founder kept the header and swapped what is under it.
 */
export function PreviewSection() {
  return (
    <section id="client-portal" className="stage pb-24 pt-20 sm:pb-32 sm:pt-28">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="mx-auto max-w-[44rem] text-center">
          <p className="eyebrow">Client portal · {PORTAL_HOST}</p>
          <ToneReveal
            sentence={PREVIEW_HEADING}
            className="headline mx-auto mt-6 max-w-[15ch] text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]"
          />
          <p className="mx-auto mt-6 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">
            {PREVIEW_LEDE}
          </p>
        </div>
      </div>

      <PreviewExpand>
        <ul className="grid w-full max-w-5xl grid-cols-2 gap-3 text-left sm:gap-4 lg:grid-cols-4">
          {PREVIEW_POINTS.map((point) => {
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
          })}
        </ul>
      </PreviewExpand>

      <div className="mx-auto w-full max-w-6xl px-6">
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
