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

/**
 * The clip that plays over the front tile, for the services that have one.
 * It sits exactly on the tile (same size, same rounded corners), so the
 * photo seems to come alive once the globe stops, and it fades out as soon
 * as the globe moves again. The canvas can only draw still images, which is
 * why the clip is a video laid on top rather than a GIF in the atlas.
 */
function TileClip({
  src,
  poster,
  playing,
}: {
  src: string | undefined;
  poster: string | undefined;
  playing: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (
      playing &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      node.currentTime = 0;
      void node.play().catch(() => {});
    } else node.pause();
  }, [playing, src]);

  if (!src) return null;
  return (
    <video
      key={src}
      ref={video}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      onPlaying={() => setReady(true)}
      onEmptied={() => setReady(false)}
      className={cn(
        'absolute left-1/2 top-[calc(50%_-_var(--infinite-menu-lift,0px))] size-[calc(var(--infinite-menu-tile,160px)_*_2)] -translate-x-1/2 -translate-y-1/2 rounded-[calc(var(--infinite-menu-tile,160px)_*_0.28)] object-cover transition-opacity duration-500',
        playing && ready ? 'opacity-100 delay-150' : 'opacity-0 duration-150',
      )}
    />
  );
}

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
              zoom={1.15}
              autoplay={4.5}
              grayscale={false}
              dim={0.18}
              theme="light"
              accentColor="#047857"
              onItemClick={(item) => router.push(item.link ?? '/services')}
              overlay={(_, index, moving) => (
                <TileClip
                  src={SPHERE_SERVICES[index]?.clip}
                  poster={SPHERE_SERVICES[index]?.clip?.replace(
                    /\.mp4$/,
                    '.webp',
                  )}
                  playing={!moving}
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
      </div>
    </section>
  );
}
