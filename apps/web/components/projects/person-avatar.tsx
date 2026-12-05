import Image from 'next/image';

import { BRAND_MARK_192 } from '@/lib/brand/assets';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/initials';

const SHADES = ['bg-neutral-900', 'bg-neutral-700', 'bg-neutral-500'];

function hash(name: string): number {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/**
 * Someone in a thread. Softmato's side wears the company mark, so a client
 * sees at a glance which replies came from the team; each client person gets
 * a stable shade from their name.
 */
export function PersonAvatar({
  name,
  softmato,
  className,
}: {
  name: string;
  softmato: boolean;
  className?: string;
}) {
  if (softmato) {
    return (
      <Image
        src={BRAND_MARK_192}
        alt=""
        width={32}
        height={32}
        className={cn(
          'size-8 shrink-0 rounded-full bg-white ring-1 ring-border grayscale',
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full font-mono text-[11px] font-medium text-white',
        SHADES[hash(name) % SHADES.length],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
