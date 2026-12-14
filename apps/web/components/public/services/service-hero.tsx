import Link from 'next/link';
import { ArrowRight, ChevronRight, Layers } from 'lucide-react';

import { BlurIn } from '@/components/motion/blur-in';

import { ServiceArt } from './service-art';
import type { PageDesign } from './showcase/design';
import { Tick } from './showcase/glyphs';
import { Photo } from './showcase/photo';

export interface HeroExtras {
  /** What the service covers, in one line above the title. */
  chip?: string;
  /** Short proofs under the buttons. */
  checks?: string[];
  /** Set when the service has photos; says where the opening one goes. */
  shape?: PageDesign['hero'];
  /** Where "See plans" goes: a service with its own table points at it. */
  plansHref?: string | undefined;
}

const FRAME = 'overflow-hidden rounded-[2rem] bg-(--tint)';

function Actions({ plansHref }: { plansHref: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/contact"
        className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-ink pl-6 pr-5 text-[15.5px] font-semibold text-white transition-colors hover:bg-[#17342a] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Start a project
        <ArrowRight className="size-[18px]" aria-hidden="true" />
      </Link>
      <Link
        href={plansHref}
        className="inline-flex h-[52px] items-center gap-2.5 rounded-full border border-border bg-card pl-5 pr-6 text-[15.5px] font-semibold transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Layers className="size-[18px]" aria-hidden="true" />
        See plans
      </Link>
    </div>
  );
}

/**
 * The top of a service page: a breadcrumb, the name, the summary and the two
 * next steps around one photo. `shape` places the photo: filling one panel
 * behind the words, right, left, or wide below (centred, or under a title row).
 */
export function ServiceHero({
  slug,
  title,
  summary,
  chip,
  checks,
  shape,
  plansHref = '/plans',
}: {
  slug: string;
  title: string;
  summary: string | null;
} & HeroExtras) {
  const centred = shape === 'wide';
  const banner = shape === 'banner';

  const name = (
    <>
      {chip ? (
        <p className="text-[14px] font-medium text-primary">{chip}</p>
      ) : (
        <ServiceArt slug={slug} className="size-16 text-foreground" />
      )}
      <BlurIn
        as="h1"
        className="headline mt-5 text-[clamp(2.6rem,5.4vw,4.75rem)] leading-[0.98] tracking-[-0.04em] text-balance"
      >
        {title}
      </BlurIn>
    </>
  );
  const rest = (
    <>
      {summary ? (
        <p className="max-w-[32ch] text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-muted-foreground">
          {summary}
        </p>
      ) : null}
      <div className="mt-8">
        <Actions plansHref={plansHref} />
      </div>
    </>
  );
  const photo = (className: string) => (
    <Photo slug={slug} name="joy" eager className={className} />
  );

  let body;
  if (shape === 'panel') {
    body = (
      <div
        className={`${FRAME} relative lg:flex lg:min-h-[540px] lg:items-center`}
      >
        <div className="relative z-10 p-8 sm:p-12 lg:w-[46%] lg:pr-0">
          {name}
          <div className="mt-6">{rest}</div>
        </div>
        {photo(
          'aspect-[16/10] w-full lg:absolute lg:bottom-0 lg:right-0 lg:aspect-[1376/768] lg:w-[66%] lg:[mask-image:linear-gradient(to_right,transparent,#000_22%)]',
        )}
      </div>
    );
  } else if (centred || banner) {
    body = (
      <>
        <div
          className={
            centred
              ? 'flex flex-col items-center text-center [&_div]:justify-center'
              : 'grid items-end gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
          }
        >
          <div>{name}</div>
          <div className={centred ? 'mt-6' : ''}>{rest}</div>
        </div>
        <div className={`${FRAME} mt-12`}>
          {photo(
            `aspect-[4/3] w-full ${centred ? 'sm:aspect-[1376/768]' : 'object-[50%_20%] sm:aspect-[2/1]'}`,
          )}
        </div>
      </>
    );
  } else {
    body = (
      <div
        className={
          shape
            ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14'
            : ''
        }
      >
        <div className="min-w-0">
          {name}
          <div className="mt-6">{rest}</div>
        </div>
        {shape ? (
          <div
            className={`${FRAME} ${shape === 'left' ? 'lg:order-first' : ''}`}
          >
            {photo('aspect-[4/3] w-full lg:aspect-square')}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <header>
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <li>
            <Link href="/services" className="hover:text-foreground">
              Services
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="text-foreground">
            {title}
          </li>
        </ol>
      </nav>

      {body}

      {checks?.length ? (
        <ul
          className={`mt-7 flex flex-wrap gap-x-8 gap-y-2.5 ${centred ? 'justify-center' : ''}`}
        >
          {checks.map((check) => (
            <li
              key={check}
              className="flex items-center gap-2 text-[14px] text-muted-foreground"
            >
              <Tick className="size-4 text-primary" />
              {check}
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
