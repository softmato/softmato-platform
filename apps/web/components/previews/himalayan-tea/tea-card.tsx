import { AddToBasket } from './cart';
import { rupees, type Tea } from './catalogue';
import { TeaPhoto } from './tea-photo';

/** One tea: its photograph, kind and garden, notes and price. */
export function TeaCard({ tea }: { tea: Tea }) {
  return (
    <article className="ht-reveal group flex flex-col">
      <div className="overflow-hidden rounded-sm bg-[#e9e3d7]">
        <TeaPhoto
          tea={tea}
          sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 90vw"
          className="aspect-[4/5] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ht-ink)]/55">
        {tea.kind} · {tea.garden}
      </p>
      <h3 className="mt-1 font-[family-name:var(--font-tea)] text-[22px] leading-tight">
        {tea.name}
      </h3>
      <p className="mb-5 mt-1.5 text-sm leading-relaxed text-[var(--ht-ink)]/65">
        {tea.notes}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--ht-ink)]/10 pt-4">
        <p className="whitespace-nowrap">
          <span className="font-semibold tabular-nums">
            {rupees(tea.price)}
          </span>
          <span className="text-xs text-[var(--ht-ink)]/55"> / 100 g</span>
        </p>
        <AddToBasket tea={tea} />
      </div>
    </article>
  );
}
