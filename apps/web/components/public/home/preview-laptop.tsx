'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { prefersReducedMotion } from '@/lib/motion/reduced-motion';
import { gsap, registerMotionPlugins } from '@/lib/motion/register';

import { screenTransform } from './laptop-screen-quads';
import { SiteShowcase } from './site-showcase';

/** Angles of the light streaks, spread round the laptop, with a stagger each. */
const STREAKS = Array.from({ length: 26 }, (_, i) => ({
  angle: (i * 360) / 26 + ((i * 37) % 11),
  delay: -((i * 0.53) % 1.8),
  length: 5 + ((i * 7) % 6),
}));

/** The lid opening, 40 frames cut from a Google Flow film (2026-12-06). */
const FRAMES = 40;
const frameSrc = (i: number) =>
  `/home/laptop-open/${String(i).padStart(2, '0')}.webp`;

/**
 * The client-portal chapter as the founder's reference film (2026-12-06):
 * green smoke drifting over the page, the header up top and a closed laptop
 * low below it. As the reader scrolls the header lifts away, the lid opens,
 * the laptop rises to the middle and light streaks fly out past it; on the
 * screen, from the moment the glass shows, the kinds of site we build play one after another (`SiteShowcase`).
 * The laptop is real footage (founder, 2026-12-06: "the real laptop", then
 * "generate the frames"): a Flow film of the lid opening, cut into 40
 * see-through frames that the scroll steps through on one <img>. The frames
 * load only as the chapter comes near.
 *
 * Built to stay smooth on a slow laptop, unlike the WebGL waves and the
 * scaled-up café site it replaced: no canvas, no filters, nothing animated
 * but `transform`, `opacity` and the frame's `src`. The light is three soft gradients drifting
 * on CSS loops, the streaks are thin divs, and the scroll scrubs a single
 * GSAP timeline. Off screen every CSS loop is paused (`OffscreenPause`).
 * Reduced motion shows the laptop open and still.
 */
export function PreviewLaptop({
  head,
  floats,
}: {
  head: ReactNode;
  /** `<li>` cards that drift in round the laptop once it is open (lg up). */
  floats?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLImageElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  // Fetch and decode every frame once the chapter is near, so stepping
  // through them on scroll never waits on the network.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const kept: HTMLImageElement[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        for (let i = 0; i < FRAMES; i++) {
          const im = new Image();
          im.src = frameSrc(i);
          im.decode?.().catch(() => {});
          kept.push(im);
        }
      },
      { rootMargin: '150% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      kept.length = 0;
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerMotionPlugins();
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      if (reduce) {
        if (frameRef.current) frameRef.current.src = frameSrc(FRAMES - 1);
        if (screenRef.current) screenRef.current.style.opacity = '1';
        gsap.set('[data-lp-word]', { opacity: 1 });
        gsap.set('[data-lp-floats] > li', { opacity: 1 });
        return;
      }
      const lid = { f: 0 };
      let shown = -1;
      // The site rides the glass from the moment it shows: each frame's
      // screen shape (laptop-screen-quads.ts) bends the overlay to fit.
      const showFrame = (i: number) => {
        const img = frameRef.current;
        const screen = screenRef.current;
        if (!img || !screen) return;
        shown = i;
        img.src = frameSrc(i);
        const rig = screen.parentElement as HTMLElement;
        const t = screenTransform(i, rig.offsetWidth / 960);
        screen.style.transform = t ?? '';
        screen.style.opacity = t ? (i < 8 ? '0.6' : '1') : '0';
      };
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        })
        .to('[data-lp-head]', { opacity: 0, y: -70, duration: 0.3 }, 0)
        .fromTo(
          '[data-lp-rig]',
          { yPercent: 8, scale: 0.8 },
          { yPercent: 0, scale: 1, duration: 0.45, ease: 'power1.inOut' },
          0.02,
        )
        // Closed to open, as the reference film: the lid swings up off the
        // keyboard while the laptop rises.
        .to(
          lid,
          {
            f: FRAMES - 1,
            duration: 0.42,
            onUpdate: () => {
              const i = Math.round(lid.f);
              if (i !== shown) showFrame(i);
            },
          },
          0.04,
        )
        .fromTo(
          '[data-lp-word]',
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.3 },
          0.18,
        )
        .fromTo(
          '[data-lp-streaks]',
          { opacity: 0 },
          { opacity: 1, duration: 0.2 },
          0.15,
        )
        .to('[data-lp-streaks]', { opacity: 0.25, duration: 0.3 }, 0.6)
        .to('[data-lp-rig]', { scale: 1.04, duration: 0.55 }, 0.45)
        // The points come in from their own side, one after another, in a
        // scattered order so it reads as floating rather than a row.
        .fromTo(
          '[data-lp-floats] > li',
          {
            opacity: 0,
            xPercent: (i: number) => (i % 2 ? 60 : -60),
            yPercent: 30,
            scale: 0.9,
          },
          {
            opacity: 1,
            xPercent: 0,
            yPercent: 0,
            scale: 1,
            duration: 0.16,
            ease: 'power2.out',
            stagger: { each: 0.06, from: 'random' },
          },
          0.38,
        );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="laptop-scroll">
      <div className="laptop-stage">
        <div className="laptop-aurora" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="laptop-streaks" data-lp-streaks="" aria-hidden="true">
          {STREAKS.map((s, i) => (
            <i
              key={i}
              style={
                {
                  '--a': `${s.angle}deg`,
                  '--d': `${s.delay}s`,
                  '--l': `${s.length}vmin`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className="laptop-head" data-lp-head="">
          {head}
        </div>

        <p className="laptop-word" data-lp-word="" aria-hidden="true">
          LIVE
        </p>

        {floats ? (
          <ul className="laptop-floats" data-lp-floats="">
            {floats}
          </ul>
        ) : null}

        <div className="laptop-view">
          <div className="laptop-rig" data-lp-rig="">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={frameRef}
              src={frameSrc(0)}
              alt=""
              width={960}
              height={614}
              decoding="sync"
              className="laptop-frame"
            />
            <div ref={screenRef} className="laptop-screen" data-lp-screen="">
              <SiteShowcase />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
