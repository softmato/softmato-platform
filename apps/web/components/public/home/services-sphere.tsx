'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import InfiniteMenu from '@/components/react-bits/infinite-menu';
import { cn } from '@/lib/cn';
import {
  SPHERE_HEADING,
  SPHERE_LEDE,
  SPHERE_SERVICES,
} from '@/lib/home/services-sphere';

const ITEMS = SPHERE_SERVICES.map((service) => ({
  image: service.image,
  title: service.title,
  description: service.description,
  link: '/services',
}));

/**
 * "What we do": every kind of work on one turning globe of tiles (React Bits'
 * InfiniteMenu). One service sits in front at a time with its sentence beside
 * it; the globe steps to the next one every few seconds, or the reader drags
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
    <section
      id="what-we-do"
      className="stage px-4 pb-20 pt-20 sm:px-6 sm:pb-28 sm:pt-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="eyebrow">What we do</p>
          <h2 className="headline mx-auto mt-6 max-w-[18ch] text-balance text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]">
            {SPHERE_HEADING}
          </h2>
          <p className="mx-auto mt-6 max-w-[48ch] text-[16px] leading-relaxed text-muted-foreground">
            {SPHERE_LEDE}
          </p>
        </div>

        <div
          ref={ref}
          className={cn(
            'relative mt-10 h-[min(78svh,640px)] min-h-[440px] w-full transition-[opacity,transform] duration-1000 ease-out',
            reached ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
          )}
        >
          {reached && (
            <InfiniteMenu
              items={ITEMS}
              count={120}
              tileSize={0.66}
              roundness={0.28}
              zoom={1.6}
              autoplay={3.5}
              grayscale={false}
              dim={0.45}
              theme="light"
              accentColor="#047857"
              onItemClick={(item) => router.push(item.link ?? '/services')}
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
      </div>
    </section>
  );
}
