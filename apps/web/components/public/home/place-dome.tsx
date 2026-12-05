'use client';

import { useEffect, useRef, useState } from 'react';

import DomeGallery from '@/components/react-bits/dome-gallery';
import { cn } from '@/lib/cn';
import { PLACE_DOME } from '@/lib/home/place';

/**
 * A dome of photos from Kathmandu and from the work (React Bits'
 * DomeGallery), under "Built in Kathmandu". Drag to look around; tap a photo
 * to open it. Like the services globe it is only mounted once the reader
 * gets near it, because it is a few hundred 3D tiles.
 */
export function PlaceDome() {
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || reached) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setReached(true);
      },
      { rootMargin: '0px 0px 20% 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reached]);

  return (
    <div
      ref={ref}
      className={cn(
        'relative mt-16 h-[min(70svh,620px)] min-h-[380px] w-full overflow-hidden rounded-[28px] transition-opacity duration-1000 sm:mt-20',
        reached ? 'opacity-100' : 'opacity-0',
      )}
    >
      {reached && (
        <DomeGallery
          images={PLACE_DOME}
          fit={0.62}
          minRadius={520}
          segments={28}
          maxVerticalRotationDeg={6}
          dragDampening={2.4}
          overlayBlurColor="var(--background)"
          imageBorderRadius="18px"
          openedImageBorderRadius="22px"
          openedImageWidth="min(520px, 86vw)"
          openedImageHeight="min(520px, 86vw)"
          grayscale={false}
        />
      )}
    </div>
  );
}
