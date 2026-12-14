import type { PageDesign } from './design';
import { Picture } from './picture';

export interface FitItem {
  name: string;
  fit: string;
  text: string;
}

const CARD =
  'overflow-hidden rounded-3xl border border-border bg-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card';

function Words({ item, className }: { item: FitItem; className: string }) {
  return (
    <div className={className}>
      <h3 className="headline text-[21px]">{item.name}</h3>
      <p className="mt-1 text-[13.5px] font-medium text-primary">{item.fit}</p>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
        {item.text}
      </p>
    </div>
  );
}

/**
 * What the service covers or who it suits, four times over, each with its own
 * picture. The page's design decides the shape: four upright cards, four wide
 * cards with the picture beside the words, or open rows between hairlines.
 */
export function FitCards({
  slug,
  items,
  shape,
}: {
  slug: string;
  items: FitItem[];
  shape: PageDesign['fit'];
}) {
  if (shape === 'pairs') {
    return (
      <ul className="grid gap-4 lg:grid-cols-2">
        {items.map((item, i) => (
          <li
            key={item.name}
            className={`${CARD} grid items-center sm:grid-cols-2`}
          >
            <Words item={item} className="p-7 sm:pr-2" />
            <Picture
              slug={slug}
              name={`fit-${i + 1}`}
              className="max-sm:order-first"
            />
          </li>
        ))}
      </ul>
    );
  }

  if (shape === 'rows') {
    return (
      <ul className="border-b border-border">
        {items.map((item, i) => (
          <li
            key={item.name}
            className="grid items-center gap-x-10 gap-y-5 border-t border-border py-7 sm:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,2fr)_minmax(0,3fr)]"
          >
            <Picture
              slug={slug}
              name={`fit-${i + 1}`}
              className="rounded-2xl border border-border sm:row-span-2 lg:row-span-1"
            />
            <div className="sm:self-end lg:self-center">
              <h3 className="headline text-[24px] leading-tight">
                {item.name}
              </h3>
              <p className="mt-1.5 text-[14px] font-medium text-primary">
                {item.fit}
              </p>
            </div>
            <p className="text-[16px] leading-relaxed text-muted-foreground sm:self-start lg:self-center">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, i) => (
        <li key={item.name} className={CARD}>
          <Picture slug={slug} name={`fit-${i + 1}`} />
          <Words item={item} className="px-6 pb-7 pt-4" />
        </li>
      ))}
    </ul>
  );
}
