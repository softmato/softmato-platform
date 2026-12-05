import Image from 'next/image';

import ScrollStack, {
  ScrollStackItem,
} from '@/components/react-bits/scroll-stack';
import { PROJECT_STEPS, STEPS_HEADING } from '@/lib/home/project-steps';

/**
 * "How a project goes": four steps as cards that stack on top of each other
 * as the reader scrolls (React Bits' ScrollStack, on the window's scroll so it
 * rides the site's own smooth scrolling). Each card is a step with its number,
 * a plain sentence or two, and one of the 3D pictures.
 *
 * It took the place of the "Software that is right" blueprint diagram on
 * 2026-12-05, at the founder's ask for a stronger section there.
 */
export function ProjectSteps() {
  return (
    <section className="stage pb-16 pt-20 sm:pb-24 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl px-6 text-center">
        <p className="eyebrow">How a project goes</p>
        <h2 className="headline mx-auto mt-6 max-w-[16ch] text-balance text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]">
          {STEPS_HEADING}
        </h2>
      </div>

      <div className="mx-auto mt-12 w-full max-w-5xl">
        <ScrollStack
          useWindowScroll
          smoothScroll={false}
          itemDistance={80}
          itemStackDistance={22}
          stackPosition="18%"
          itemScale={0.04}
          baseScale={0.88}
          dimAmount={0.08}
          holdDistance={120}
        >
          {PROJECT_STEPS.map((step, index) => (
            <ScrollStackItem
              key={step.title}
              itemClassName="!h-auto min-h-[19rem] !p-7 sm:!p-10"
              style={{
                background:
                  'radial-gradient(120% 120% at 100% 0%, color-mix(in oklab, var(--primary) 7%, var(--card)) 0%, var(--card) 55%)',
                color: 'var(--foreground)',
                boxShadow:
                  'inset 0 0 0 1px var(--border), 0 -12px 40px -20px color-mix(in oklab, var(--foreground) 25%, transparent), 0 24px 48px -28px color-mix(in oklab, var(--foreground) 35%, transparent)',
              }}
            >
              <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] sm:gap-10">
                <div className="text-left">
                  <span className="numeric inline-flex size-10 items-center justify-center rounded-full bg-primary text-[14px] font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <h3 className="headline mt-5 text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-[46ch] text-[15.5px] leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
                <Image
                  src={step.image}
                  alt=""
                  width={640}
                  height={480}
                  sizes="(min-width: 640px) 20rem, 90vw"
                  className="aspect-[4/3] w-full rounded-2xl object-cover shadow-[0_18px_40px_-24px_color-mix(in_oklab,var(--foreground)_45%,transparent)]"
                />
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </div>
    </section>
  );
}
