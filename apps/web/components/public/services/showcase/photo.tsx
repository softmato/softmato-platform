export type PhotoName = 'joy' | 'work' | 'before' | 'after';

/**
 * One of a service's studio photos, from `public/services/photos/<slug>/`: the
 * result (`joy`), us at work (`work`), and the same person before and after.
 * The backdrop is pure white and multiplied, so a photo takes the colour of
 * the container it sits in and needs no edge of its own. The people are
 * generated, not customers, so nothing beside a photo may name or quote them.
 */
export function Photo({
  slug,
  name,
  className = '',
  eager = false,
}: {
  slug: string;
  name: PhotoName;
  className?: string;
  eager?: boolean;
}) {
  const half = name === 'before' || name === 'after';
  const file = `/services/photos/${slug}/${name}`;
  return (
    <picture className="contents">
      <source srcSet={`${file}.avif`} type="image/avif" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${file}.webp`}
        alt=""
        width={half ? 672 : 1376}
        height={768}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        className={`block select-none object-cover mix-blend-multiply ${className}`}
      />
    </picture>
  );
}
