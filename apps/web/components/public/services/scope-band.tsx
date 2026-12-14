import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';

import { ScopeArt } from './service-art';
import './showcase/showcase.css';

const DEFAULT_TEXT =
  'Every engagement starts with a written scope: what gets built, what it costs, and when it lands.';

/**
 * The close of the services pages: how work is priced, and where to go next.
 * `text` is the services page's own second paragraph when the CMS has one.
 */
export function ScopeBand({ text }: { text?: string | null | undefined }) {
  return (
    <section className="sc-grid relative mt-20 overflow-hidden rounded-3xl bg-ink p-8 text-white sm:p-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgba(123,224,176,0.28),transparent_65%)]"
      />

      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex items-center gap-6">
          <span className="flex size-16 flex-none items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-[#7be0b0]">
            <ScopeArt className="size-10" />
          </span>
          <div>
            <h2 className="headline text-[clamp(1.6rem,3vw,2.2rem)] leading-tight">
              Scoped in writing first
            </h2>
            <p className="mt-2 max-w-[56ch] text-[15.5px] leading-relaxed text-white/65">
              {(text ?? DEFAULT_TEXT).replace(/\s*\n\s*/g, ' ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/plans"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-[15px] font-semibold transition-colors hover:border-white/55 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/40"
          >
            <Layers className="size-4" aria-hidden="true" />
            See plans
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[#7be0b0] px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-[#9bebc5] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/40"
          >
            Start a project
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
