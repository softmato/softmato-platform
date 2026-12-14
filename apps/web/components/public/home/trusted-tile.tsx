import { Tilt } from '@/components/motion/tilt';
import type { OWN_PRODUCTS } from '@/lib/home/how-we-work';

export type TrustedName = (typeof OWN_PRODUCTS)[number];

export type TrustedSlot = { name: TrustedName } | { open: true };

/**
 * One tile on the wall: a product we run, its mark on white, or an open slot
 * that says "Waiting for you" (the founder's words, 2026-12-05) — a place for
 * the reader's own project, not a photo standing in for a customer. The tile
 * leans toward the pointer and its content grows a little on hover.
 */
export function TrustedTile({ slot }: { slot: TrustedSlot }) {
  return (
    <Tilt max={10}>
      {'name' in slot ? (
        <div className="trusted-tile trusted-filled">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slot.name.src}
            alt=""
            width={Math.round(64 * slot.name.ratio)}
            height={64}
            loading="lazy"
            decoding="async"
            className="trusted-pop h-auto max-h-[40%] w-[58%] object-contain"
          />
          <span className="trusted-pop sr-only text-[12px] font-semibold text-foreground sm:not-sr-only">
            {slot.name.name}
          </span>
        </div>
      ) : (
        <div className="trusted-tile trusted-open">
          <span aria-hidden="true" className="trusted-pop trusted-plus">
            +
          </span>
          <span className="trusted-pop sr-only text-[12px] font-medium sm:not-sr-only">
            Waiting for you
          </span>
        </div>
      )}
    </Tilt>
  );
}
