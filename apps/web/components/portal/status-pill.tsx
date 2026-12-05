import { cn } from '@/lib/cn';
import { PROJECT_LABEL, type ProjectStatus } from '@/lib/projects/labels';

const STYLE: Record<ProjectStatus, { pill: string; dot: string }> = {
  active: {
    pill: 'bg-foreground text-background ring-foreground',
    dot: 'bg-background',
  },
  on_hold: {
    pill: 'bg-card text-foreground ring-border',
    dot: 'border border-foreground bg-transparent',
  },
  completed: {
    pill: 'bg-muted text-foreground ring-border',
    dot: 'bg-foreground',
  },
  cancelled: {
    pill: 'bg-muted text-muted-foreground ring-border',
    dot: 'bg-muted-foreground/60',
  },
};

/** A project's state as a pill: black while live, grey once it is over. */
export function StatusPill({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const style = STYLE[status];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        style.pill,
        className,
      )}
    >
      <span className="flex size-2">
        <span className={cn('inline-flex size-2 rounded-full', style.dot)} />
      </span>
      {PROJECT_LABEL[status]}
    </span>
  );
}
