import Image from 'next/image';

import { cn } from '@/lib/cn';

import type { Tea } from './catalogue';

/**
 * A tea's photograph: the leaf in a bowl beside a cup of it, on linen.
 * Made in Google Flow for this preview (2026-12-06); the files are the
 * sample client's own product shots, `public/previews/himalayan-tea/`.
 */
export function TeaPhoto({
  tea,
  className,
  sizes = '80px',
  priority = false,
}: {
  tea: Tea;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={`/previews/himalayan-tea/tea-${tea.id}.webp`}
      alt={`${tea.name}, loose leaf and brewed`}
      width={928}
      height={1152}
      sizes={sizes}
      priority={priority}
      className={cn('object-cover', className)}
    />
  );
}
