import { cn } from '@/lib/cn';

/**
 * A compact progress bar with one segment per stage — the card-sized version
 * of `StageTrack`. Segments rather than a percentage, because "3 of 5 stages"
 * is what a client can check against the plan; 60% is not.
 */
export function StageProgress({
  total,
  done,
  className,
}: {
  total: number;
  done: number;
  className?: string;
}) {
  if (total === 0) return null;

  return (
    <div
      role="img"
      aria-label={`${done} of ${total} stages done`}
      className={cn('flex gap-1', className)}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            'h-1.5 flex-1 rounded-full',
            i < done
              ? 'bg-foreground'
              : i === done
                ? 'bg-foreground/35'
                : 'bg-foreground/10',
          )}
        />
      ))}
    </div>
  );
}
