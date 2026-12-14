/**
 * One of a service's small studio pictures, `fit-1…4`, from
 * `public/services/art/<slug>/`. Cut on pure white so it sits in a card with
 * no frame. It repeats what the words beside it say, so it has no alt text.
 */
export function Picture({
  slug,
  name,
  className = '',
}: {
  slug: string;
  name: `fit-${number}`;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/services/art/${slug}/${name}.webp`}
      alt=""
      width={678}
      height={374}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`h-auto w-full select-none ${className}`}
    />
  );
}
