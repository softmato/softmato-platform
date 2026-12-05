'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import InfiniteMenu from '@/components/react-bits/infinite-menu';
import { cn } from '@/lib/cn';
import {
  SPHERE_HEADING,
  SPHERE_LEDE,
  SPHERE_SERVICES,
} from '@/lib/home/services-sphere';

/**
 * The front tile's name and line, on a frosted card under the globe. On a
 * globe this dense, text set beside the tile (the component's own layout)
 * ran over the neighbouring photos, so it moved to a card of its own.
 */
function ServiceCaption({
  title,
  description,
  index,
  moving,
}: {
  title: string;
  description: string;
  index: number;
  moving: boolean;
}) {
  return (
    <div className="absolute inset-x-0 bottom-5 flex justify-center px-4 sm:bottom-8">
      <Link
        href="/services"
        className={cn(
          'pointer-events-auto flex w-full max-w-[30rem] items-center gap-4 rounded-2xl border border-border/70 bg-background/85 p-3 pl-5 shadow-[0_24px_48px_-28px_color-mix(in_oklab,var(--foreground)_45%,transparent)] backdrop-blur-md transition-[opacity,translate] duration-500 ease-out',
          moving
            ? 'pointer-events-none translate-y-3 opacity-0 duration-150'
            : 'translate-y-0 opacity-100',
        )}
      >
        <span className="numeric shrink-0 text-[12px] text-muted-foreground">
          {String(index + 1).padStart(2, '0')}/
          {String(SPHERE_SERVICES.length).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span className="headline block truncate text-[clamp(1.15rem,2vw,1.45rem)] leading-tight">
            {title}
          </span>
          <span className="block truncate text-[14px] text-muted-foreground">
            {description}
          </span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <ArrowUpRight className="size-5" aria-hidden="true" />
        </span>
      </Link>
    </div>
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
      { rootMargin: '0px 0px -15% 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reached]);

  return (
    <section id="what-we-do" className="stage pb-20 pt-20 sm:pb-28 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="eyebrow">What we do</p>
          <h2 className="headline mx-auto mt-6 max-w-[18ch] text-balance text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]">
            {SPHERE_HEADING}
          </h2>
          <p className="mx-auto mt-6 max-w-[48ch] text-[16px] leading-relaxed text-muted-foreground">
            {SPHERE_LEDE}
          </p>
        </div>
      </div>

      {/* Edge to edge: the globe fills the screen's width, not the text column. */}
      <div
        ref={ref}
        className={cn(
          'relative mt-8 h-[min(82svh,760px)] min-h-[460px] w-full transition-[opacity,transform] duration-1000 ease-out',
          reached ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        )}
      >
        {reached && (
          <InfiniteMenu
            items={ITEMS}
            count={240}
            tileSize={0.78}
            roundness={0.28}
            zoom={0.62}
            autoplay={4.5}
            grayscale={false}
            dim={0.12}
            theme="light"
            accentColor="#047857"
            // The globe fades out at every edge instead of being cut off.
            canvasClassName="[mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent),linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)] [-webkit-mask-composite:source-in]"
            onItemClick={(item) => router.push(item.link ?? '/services')}
            renderInfo={(item, index, moving) => (
              <ServiceCaption
                title={item.title ?? ''}
                description={item.description ?? ''}
                index={index}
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
