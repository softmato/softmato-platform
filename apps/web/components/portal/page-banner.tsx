import type { LucideIcon } from 'lucide-react';

import { IconChip } from './icon-chip';

/** The top of a list page (invoices, files): icon, title, a line. */
export function PageBanner({
  icon,
  eyebrow,
  title,
  description,
  aside,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  aside?: React.ReactNode;
}) {
  return (
    <section className="flex items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7">
      <IconChip icon={icon} size="lg" className="hidden sm:grid" />
      <div className="min-w-0 flex-1">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-1 text-[30px] sm:text-[36px]">{title}</h1>
        <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {aside ? <div className="mt-4">{aside}</div> : null}
      </div>
    </section>
  );
}
