'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { ToneReveal } from '@/components/motion/tone-reveal';
import InfiniteMenu from '@/components/react-bits/infinite-menu';
import { cn } from '@/lib/cn';
import {
  SPHERE_HEADING,
  SPHERE_LEDE,
  SPHERE_SERVICES,
} from '@/lib/home/services-sphere';

/*
 * Where the front tile's edges are: `--infinite-menu-tile` is its half-size
 * in px, `--infinite-menu-lift` how far the globe is raised on a phone.
 */
const TILE_TOP =
  'calc(50% - var(--infinite-menu-lift, 0px) - var(--infinite-menu-tile, 160px))';
const TILE_BOTTOM =
  'calc(50% - var(--infinite-menu-lift, 0px) + var(--infinite-menu-tile, 160px))';

/**
 * The front tile's name above it and its line below it, both centred on
 * the tile. Beside the tile (the component's own layout) the text ran onto
 * the neighbouring photos; above and below there is always clear space, and
 * each sits on a soft white pill in case a tile drifts behind it mid-turn.
 */
function TileText({
  title,
  description,
  moving,
}: {
  title: string;
  description: string;
  moving: boolean;
}) {
  const fade = cn(
    'transition-[opacity,translate] duration-500 ease-out',
    moving ? 'opacity-0 duration-150' : 'opacity-100',
  );
  return (
    <>
      <div
        className="absolute inset-x-0 flex -translate-y-full justify-center px-4 pb-4"
        style={{ top: TILE_TOP }}
      >
        <h3
          className={cn(
            'headline rounded-full bg-background/80 px-5 py-1.5 text-center text-[clamp(1.5rem,3vw,2.4rem)] leading-tight backdrop-blur-sm',
            fade,
            moving ? 'translate-y-2' : 'translate-y-0',
          )}
        >
          {title}
        </h3>
      </div>
      <div
        className="absolute inset-x-0 flex justify-center px-4 pt-4"
        style={{ top: TILE_BOTTOM }}
      >
        <Link
          href="/services"
          className={cn(
            'pointer-events-auto flex items-center gap-3 rounded-full bg-background/80 py-1.5 pl-5 pr-1.5 text-[15px] text-muted-foreground backdrop-blur-sm sm:text-[16px]',
            fade,
            moving ? 'pointer-events-none -translate-y-2' : 'translate-y-0',
          )}
        >
          {description}
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </>
  );
}

const ITEMS = SPHERE_SERVICES.map((service) => ({
  image: service.image,
  ...(service.clip ? { video: service.clip } : {}),
  title: service.title,
  description: service.description,
  link: '/services',
}));

/**
 * "What we do": every kind of work on one turning globe of tiles (React Bits'
 * InfiniteMenu). One service sits in front at a time with its sentence beside
 * it; every copy of a service shows the same photo, and the ones with a clip play it on every copy. The globe steps to the next one every few seconds, or the reader drags
 * it. The arrow under the front tile opens the services page.
 *
 * It replaced the three-service chapter and the service cards lower down on
 * 2026-12-05, which said the same things twice.
 *
 * **It plays when it is reached.** The globe is only mounted once the section
 * comes near the screen, so its spin-in runs as the reader scrolls to it
 * rather than off screen on page load; the frame fades and lifts in with it.
 * A plain list of the same services is in the page for screen readers and
 * search engines, since the globe is a canvas.
 */
export function ServicesSphere() {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || reached) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setReached(true);
      },
      // Mount well before the section is on screen, so the globe's
      // start-up and clip loading don't freeze the scroll. The entrance
      // still waits until the globe is actually visible.
      { rootMargin: '900px 0px 900px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reached]);

  return (
    <section id="what-we-do" className="stage pb-20 pt-20 sm:pb-28 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="eyebrow">What we do</p>
          <ToneReveal
            sentence={SPHERE_HEADING}
            className="display mx-auto mt-7 max-w-[19ch] text-balance text-[clamp(2.25rem,4.6vw,3.9rem)]"
          />
          <p className="mx-auto mt-7 max-w-[44ch] text-[16px] leading-relaxed text-muted-foreground">
            {SPHERE_LEDE}
          </p>
        </div>
      </div>

      {/* Edge to edge: the globe fills the screen's width, not the text column. */}
      <div
        ref={ref}
        className={cn(
          'relative mx-auto mt-8 h-[min(80svh,720px)] min-h-[460px] w-full max-w-[1180px] transition-[opacity,transform] duration-1000 ease-out',
          reached ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        )}
      >
        {reached && (
          <InfiniteMenu
            items={ITEMS}
            count={84}
            tileSize={0.7}
            roundness={0.28}
            zoom={1.4}
            autoplay={4.5}
            // Open on the close-up, not a fly-in, and only lean back a
            // little on a drag, so it slides across half the globe rather
            // than pulling out to the whole ball.
            pullBack={0.28}
            grayscale={false}
            dim={0.12}
            theme="light"
            accentColor="#047857"
            // The globe fades out at every edge instead of being cut off.
            canvasClassName="[mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent),linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)] [-webkit-mask-composite:source-in]"
            onItemClick={(item) => router.push(item.link ?? '/services')}
            renderInfo={(item, _index, moving) => (
              <TileText
                title={item.title ?? ''}
                description={item.description ?? ''}
                moving={moving}
              />
            )}
          />
        )}
      </div>

      <ul className="sr-only">
        {SPHERE_SERVICES.map((service) => (
          <li key={service.title}>
            {service.title}: {service.description}
          </li>
        ))}
      </ul>
    </section>
  );
}
