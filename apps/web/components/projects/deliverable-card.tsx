import {
  CircleCheckBig,
  CircleDashed,
  ExternalLink,
  Eye,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';

import { BsDate } from '@/components/ui/bs-date';
import { cn } from '@/lib/cn';
import type { DeliverableView } from '@/lib/projects/bundle';
import {
  DELIVERABLE_ADMIN_LABEL,
  DELIVERABLE_LABEL,
  type DeliverableStatus,
} from '@/lib/projects/labels';

const LOOK: Record<
  DeliverableStatus,
  { icon: LucideIcon; chip: string; pill: string }
> = {
  in_progress: {
    icon: CircleDashed,
    chip: 'bg-muted text-muted-foreground',
    pill: 'bg-muted text-muted-foreground',
  },
  in_review: {
    icon: Eye,
    chip: 'bg-foreground text-background',
    pill: 'bg-foreground text-background',
  },
  approved: {
    icon: CircleCheckBig,
    chip: 'bg-muted text-foreground',
    pill: 'bg-muted text-foreground',
  },
  changes_requested: {
    icon: RotateCcw,
    chip: 'bg-muted text-foreground',
    pill: 'ring-1 ring-inset ring-foreground text-foreground',
  },
};

/**
 * One deliverable, with an icon for its state. `side` picks whose
 * words the status is in — "Ready for your review" to a client is "With
 * client for review" to the admin. `children` holds the side's controls.
 */
export function DeliverableCard({
  deliverable: d,
  side,
  children,
}: {
  deliverable: DeliverableView;
  side: 'client' | 'admin';
  children?: React.ReactNode;
}) {
  const label = side === 'client' ? DELIVERABLE_LABEL : DELIVERABLE_ADMIN_LABEL;
  const look = LOOK[d.status];
  const Icon = look.icon;
  const waiting = side === 'client' && d.status === 'in_review';

  return (
    <article
      className={cn(
        'rounded-xl border bg-card px-4 py-3.5',
        waiting ? 'border-foreground/40' : 'border-border',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl',
            look.chip,
          )}
        >
          <Icon className="size-[18px]" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug">{d.title}</h3>
            <span
              className={cn(
                'whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
                look.pill,
              )}
            >
              {label[d.status]}
            </span>
          </div>

          {d.description ? (
            <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
              {d.description}
            </p>
          ) : null}

          {d.linkUrl || (d.reviewedAt && d.reviewerName) ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {d.linkUrl ? (
                <a
                  href={d.linkUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Open it
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : null}
              {d.reviewedAt && d.reviewerName ? (
                <span>
                  Reviewed by {d.reviewerName}, <BsDate date={d.reviewedAt} />
                </span>
              ) : null}
            </div>
          ) : null}

          {children}
        </div>
      </div>
    </article>
  );
}
