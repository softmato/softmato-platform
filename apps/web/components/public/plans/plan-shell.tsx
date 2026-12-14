import type { ReactNode } from 'react';
import Link from 'next/link';

import { PlanArt, type PlanLevel } from './plan-art';

const rupees = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;

/**
 * The one billing card every plan on the site is drawn with: mark, name, who
 * it is for, the price slot, one button, then what it includes. Where the
 * founder has set no figure the slot says so, because scope decides the price.
 * Dark text throughout; the only colour is the mark's hub.
 */
export function PlanShell({
  level,
  name,
  tagline,
  price,
  previous,
  service,
  id,
  children,
}: {
  level: PlanLevel;
  name: string;
  tagline: string;
  /** Rupees a month, from. */
  price?: number | undefined;
  /** The plan this one builds on, for the "Everything in …, plus" line. */
  previous?: string | undefined;
  /** The service's name, so the button says what the quote is for. */
  service?: string | undefined;
  id?: string;
  children: ReactNode;
}) {
  return (
    <article
      id={id}
      className="plan-card flex flex-col rounded-3xl border border-border bg-card p-7 sm:p-8"
    >
      <PlanArt level={level} className="size-16 text-foreground" />

      <h3 className="headline mt-7 text-[34px] leading-none">{name}</h3>
      <p className="mt-3 text-[16px] leading-snug text-foreground lg:min-h-[2lh]">
        {tagline}
      </p>

      <p className="mt-7 text-[20px] font-semibold text-foreground">
        {price ? (
          <>
            {rupees(price)}
            <span className="text-[14px] font-normal text-foreground/70">
              {' '}
              / month
            </span>
          </>
        ) : (
          'Priced on scope'
        )}
      </p>
      <p className="mt-1 text-[14px] text-foreground/70">
        {price ? 'Starting price' : 'Quoted after we talk it through'}
      </p>

      <Link
        href="/contact"
        aria-label={`Get a quote for ${service ? `${service}, ` : ''}${name}`}
        className="mt-7 flex h-11 flex-none items-center justify-center rounded-xl bg-foreground text-[15px] font-medium text-background transition-colors hover:bg-foreground/85 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Get a quote
      </Link>

      <hr className="my-7 border-border" />

      {previous ? (
        <p className="mb-4 text-[15px] font-semibold text-foreground">
          Everything in {previous}, plus:
        </p>
      ) : null}

      {children}
    </article>
  );
}
