import type { PageDesign } from './design';
import { Cross, Tick } from './glyphs';
import { Photo } from './photo';

type Side = 'before' | 'after';

function Lines({ side, lines }: { side: Side; lines: string[] }) {
  const Mark = side === 'before' ? Cross : Tick;
  return (
    <div>
      <h3 className="headline text-[21px]">
        {side === 'before' ? 'Before' : 'After'}
      </h3>
      <ul
        className={`mt-5 space-y-3.5 text-[16px] leading-snug ${side === 'before' ? 'text-muted-foreground' : ''}`}
      >
        {lines.map((line) => (
          <li key={line} className="flex gap-3">
            <Mark
              className={`mt-0.5 size-4 flex-none ${side === 'after' ? 'text-primary' : ''}`}
            />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

const TINT = { before: 'bg-muted', after: 'bg-(--tint)' } as const;

/**
 * What changes once we run it: the same person before and after, beside the
 * same three problems turned round. Two cards, one joined block, the photos
 * either side of the words, or two wide rows that swap sides.
 */
export function BeforeAfter({
  slug,
  before,
  after,
  shape,
}: {
  slug: string;
  before: string[];
  after: string[];
  shape: PageDesign['impact'];
}) {
  const sides = [
    ['before', before],
    ['after', after],
  ] as const;

  if (shape === 'middle') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,3fr)]">
        <div className="overflow-hidden rounded-3xl bg-muted">
          <Photo
            slug={slug}
            name="before"
            className="aspect-square h-full w-full object-top"
          />
        </div>
        <div className="space-y-9 rounded-3xl border border-border bg-card p-8 max-lg:order-last sm:max-lg:col-span-2">
          <Lines side="before" lines={before} />
          <div className="border-t border-border pt-8">
            <Lines side="after" lines={after} />
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl bg-(--tint)">
          <Photo
            slug={slug}
            name="after"
            className="aspect-square h-full w-full object-top"
          />
        </div>
      </div>
    );
  }

  if (shape === 'stacked') {
    return (
      <div className="space-y-4">
        {sides.map(([side, lines]) => (
          <div
            key={side}
            className={`grid items-center overflow-hidden rounded-3xl md:grid-cols-2 ${TINT[side]}`}
          >
            <Photo
              slug={slug}
              name={side}
              className={`aspect-[4/3] w-full object-top ${side === 'after' ? 'md:order-last' : ''}`}
            />
            <div className="p-8 sm:p-12">
              <Lines side={side} lines={lines} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const joined = shape === 'joined';
  return (
    <div
      className={`grid md:grid-cols-2 ${joined ? 'overflow-hidden rounded-3xl border border-border bg-card md:divide-x md:divide-border' : 'gap-4'}`}
    >
      {sides.map(([side, lines]) => (
        <div
          key={side}
          className={
            joined
              ? 'flex flex-col'
              : `flex flex-col overflow-hidden rounded-3xl ${TINT[side]}`
          }
        >
          <div className={joined ? `order-last mt-auto ${TINT[side]}` : ''}>
            <Photo
              slug={slug}
              name={side}
              className="aspect-[4/3] w-full object-top"
            />
          </div>
          <div className="p-8 sm:p-10">
            <Lines side={side} lines={lines} />
          </div>
        </div>
      ))}
    </div>
  );
}
