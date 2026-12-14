import { Fragment, type CSSProperties } from 'react';

/**
 * A photo in a clipping frame, so it can drift in (scale) without spilling.
 * Each `.webp` has a lighter `.avif` beside it.
 */
export function Photo({ src, className }: { src: string; className?: string }) {
  return (
    <span className={className}>
      <picture className="contents">
        <source srcSet={src.replace('.webp', '.avif')} type="image/avif" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" decoding="async" />
      </picture>
    </span>
  );
}

/** A see-through cut-out (a person, a mountain) that settles up into place. */
export function Cutout({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

/**
 * A headline whose words rise out of a mask, one after another. A lone `/`
 * breaks the line, so the lines can match a reference layout.
 */
export function Title({ text }: { text: string }) {
  return (
    <h4>
      {text.split(' ').map((w, i) =>
        w === '/' ? (
          <br key={i} />
        ) : (
          <Fragment key={i}>
            <span className="site__w">
              <span style={{ '--w': i } as CSSProperties}>{w}</span>
            </span>{' '}
          </Fragment>
        ),
      )}
    </h4>
  );
}

/** Stagger step for a part that settles in after the slide appears. */
export const k = (n: number) => ({ '--k': n }) as CSSProperties;
