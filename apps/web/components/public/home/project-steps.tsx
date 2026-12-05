'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/cn';
import { PROJECT_STEPS, STEPS_HEADING } from '@/lib/home/project-steps';
import { prefersReducedMotion } from '@/lib/motion/reduced-motion';
import {
  gsap,
  registerMotionPlugins,
  ScrollTrigger,
} from '@/lib/motion/register';

/**
 * "How a project goes": the founder's reference (2026-12-05) of a sticky
 * list beside a scrolling column of pictures. On wide screens the heading
 * and the four numbered steps hold still on the left; the step whose picture
 * is in the middle of the screen is lit and opens its sentence, the rest are
 * dim. On the right each picture tilts back in 3D as it comes up, lies flat
 * in the middle, and tilts away as it leaves, scrubbed to the scroll.
 *
 * On phones it is a plain list: each step's picture with its text under it.
 * Reduced motion keeps the layout and drops the tilt.
 */
export function ProjectSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerMotionPlugins();
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const count = PROJECT_STEPS.length;
      ScrollTrigger.create({
        trigger: '[data-step-cards]',
        start: 'top center',
        end: 'bottom center',
        onUpdate: (self) =>
          setActive(Math.min(count - 1, Math.floor(self.progress * count))),
      });
      gsap.utils.toArray<HTMLElement>('[data-step-card]').forEach((card) => {
        if (reduce) return;
        gsap.fromTo(
          card,
          { rotateX: 32, scale: 0.86, opacity: 0.35 },
          {
            rotateX: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'center center',
              scrub: true,
            },
          },
        );
        gsap.to(card, {
          rotateX: -32,
          scale: 0.86,
          opacity: 0.35,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: card,
            start: 'center center',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="stage px-6 pb-16 pt-20 sm:pb-24 sm:pt-28">
      <div
        ref={ref}
        className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16"
      >
        <div className="lg:sticky lg:top-[18vh] lg:self-start">
          <p className="eyebrow">How a project goes</p>
          <h2 className="headline mt-6 max-w-[14ch] text-balance text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.06]">
            {STEPS_HEADING}
          </h2>

          <ol className="mt-10 hidden space-y-5 lg:block">
            {PROJECT_STEPS.map((step, i) => (
              <li
                key={step.title}
                className={cn(
                  'transition-opacity duration-500',
                  i === active ? 'opacity-100' : 'opacity-40',
                )}
              >
                <p className="flex items-baseline gap-4">
                  <span className="numeric text-[13px] text-muted-foreground">
                    {i + 1}
                  </span>
                  <span className="text-[17px] font-medium">{step.title}</span>
                </p>
                <div
                  className={cn(
                    'grid transition-[grid-template-rows] duration-500 ease-out',
                    i === active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <p className="overflow-hidden pl-[1.85rem] text-[15px] leading-relaxed text-muted-foreground">
                    <span className="block max-w-[42ch] pt-2">{step.body}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div
          data-step-cards=""
          className="space-y-14 lg:space-y-[22vh] lg:py-[12vh]"
        >
          {PROJECT_STEPS.map((step, i) => (
            <div key={step.title} className="[perspective:1100px]">
              <figure
                data-step-card=""
                className="overflow-hidden rounded-[22px] bg-card shadow-[inset_0_0_0_1px_var(--border),0_30px_60px_-34px_color-mix(in_oklab,var(--foreground)_45%,transparent)] [transform-origin:50%_50%] will-change-transform"
              >
                <figcaption className="flex items-center gap-3 border-b border-border px-5 py-3 text-[13px] text-muted-foreground">
                  <span aria-hidden="true" className="flex gap-1.5">
                    <span className="size-2.5 rounded-full bg-border" />
                    <span className="size-2.5 rounded-full bg-border" />
                    <span className="size-2.5 rounded-full bg-border" />
                  </span>
                  <span className="numeric">Step {i + 1}</span>
                </figcaption>
                <Image
                  src={step.image}
                  alt=""
                  width={960}
                  height={720}
                  sizes="(min-width: 1024px) 34rem, 90vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>

              <div className="mt-5 lg:hidden">
                <h3 className="text-[19px] font-medium">
                  <span className="numeric mr-3 text-[14px] text-muted-foreground">
                    {i + 1}
                  </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
