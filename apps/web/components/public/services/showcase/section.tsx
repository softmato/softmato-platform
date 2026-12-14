import type { ReactNode } from 'react';

import './showcase.css';

/**
 * A chapter of a service page: a mono label on a short rule, the title large
 * on the left with its line beside it on the right, then the content.
 * `tinted` lays the chapter on a full-width quiet band.
 *
 * A plain chapter is skipped by the browser until it nears the screen
 * (`content-visibility`), which keeps a long service page quick to open. A
 * tinted or `wide` one is not: that would clip what reaches past the column.
 */
export function ShowcaseSection({
  id,
  label,
  title,
  lead,
  tinted = false,
  wide = false,
  children,
}: {
  id: string;
  label: string;
  title: string;
  lead?: string;
  tinted?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={
        tinted
          ? 'relative mt-24 py-20 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:border-y before:border-border before:bg-muted/40'
          : wide
            ? 'mt-24'
            : 'mt-24 [contain-intrinsic-size:auto_720px] [content-visibility:auto]'
      }
    >
      <header className="grid items-end gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-10">
        <div>
          <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-primary">
            <span aria-hidden="true" className="h-px w-6 bg-primary" />
            {label}
          </p>
          <h2
            id={id}
            className="headline mt-4 scroll-mt-28 text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02]"
          >
            {title}
          </h2>
        </div>
        {lead ? (
          <p className="max-w-[44ch] text-[16.5px] leading-relaxed text-muted-foreground md:pb-2">
            {lead}
          </p>
        ) : null}
      </header>
      <div className="mt-12">{children}</div>
    </section>
  );
}
