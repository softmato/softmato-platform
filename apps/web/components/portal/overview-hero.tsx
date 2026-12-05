import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

/**
 * The welcome banner: who they are, one sentence on what needs them, and the
 * shortest path to it. Deep brand green with a glow, and the product-building
 * scene from the marketing site.
 */
export function OverviewHero({
  clientName,
  greeting,
  summary,
  action,
}: {
  clientName: string;
  greeting: string;
  summary: string;
  action?: { label: string; href: string } | undefined;
}) {
  return (
    <section className="rounded-2xl bg-foreground px-6 py-8 text-background sm:px-10 sm:py-10">
      <div>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ring-background/25">
            <Sparkles className="size-3.5 opacity-70" aria-hidden="true" />
            {clientName}
          </p>
          <h1 className="display mt-4 text-[34px] sm:text-[46px]">
            {greeting}
          </h1>
          <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed opacity-75">
            {summary}
          </p>
          {action ? (
            <Link
              href={action.href}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-background/60"
            >
              {action.label}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
