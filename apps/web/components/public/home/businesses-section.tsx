'use client';

import Masonry from '@/components/react-bits/masonry';
import {
  BUSINESSES,
  BUSINESSES_HEADING,
  BUSINESSES_LEDE,
} from '@/lib/home/businesses';

import { useNarrow } from './preview-expand';

const ITEMS = BUSINESSES.map((business) => ({
  id: business.id,
  img: business.img,
  width: business.w * 100,
  height: business.h * 100,
  title: business.title,
  description: business.description,
  alt: `${business.title}: ${business.description}`,
}));

/**
 * "Made for businesses like yours": real photos of the kinds of business we
 * build for, in a masonry grid (React Bits' Masonry) that rises in as it is
 * scrolled to. Each tile says what we would make for that business. These
 * are examples, not clients.
 */
export function BusinessesSection() {
  // Two columns on a phone, so nine photos are not nine screens of scrolling.
  const narrow = useNarrow();
  return (
    <section className="stage px-4 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-[40rem]">
          <p className="eyebrow">Who we build for</p>
          <h2 className="headline mt-6 max-w-[16ch] text-balance text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]">
            {BUSINESSES_HEADING}
          </h2>
          <p className="mt-6 max-w-[52ch] text-[16px] leading-relaxed text-muted-foreground">
            {BUSINESSES_LEDE}
          </p>
        </div>

        <Masonry
          items={ITEMS}
          columns={narrow ? 2 : 'auto'}
          columnWidth={300}
          gap={narrow ? 10 : 16}
          radius={narrow ? 14 : 20}
          animateFrom="bottom"
          stagger={0.06}
          blurToFocus
          revealOnScroll
          hoverEffect="zoom"
          captions="always"
          lightbox={false}
          className="mt-12"
        />
      </div>
    </section>
  );
}
