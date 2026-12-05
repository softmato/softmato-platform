import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { TEAS } from '@/components/previews/himalayan-tea/catalogue';
import { TeaCard } from '@/components/previews/himalayan-tea/tea-card';

/**
 * The sample client's home page, redesigned on photographs (founder,
 * 2026-12-06: the drawn hills and tins read as AI-made). Every photo is the
 * client's own, made in Google Flow and kept in `public/previews/himalayan-tea/`.
 */
const ART = '/previews/himalayan-tea';

const FACTS = [
  ['Three gardens', 'Ilam, Kanyam and Dhankuta, in the hills of Koshi.'],
  [
    'Packed the same week',
    'Picked, rolled, dried and sealed in small batches.',
  ],
  ['Free valley delivery', 'Inside Kathmandu valley, on orders over Rs 2,000.'],
];

const STEPS = [
  [
    'Picked by hand',
    'Two leaves and a bud, from bushes on the Ilam hillsides.',
  ],
  [
    'Rolled and dried',
    'In the garden’s own factory, the same week it is picked.',
  ],
  ['Packed for you', 'Sealed in small batches, and on its way to you.'],
];

const GARDENS = [
  {
    name: 'Ilam',
    photo: 'garden-ilam',
    line: 'Nepal’s oldest tea district, and home to most of our black teas.',
  },
  {
    name: 'Kanyam',
    photo: 'garden-kanyam',
    line: 'Rolling estates on the ridge road, known for bright green teas.',
  },
  {
    name: 'Dhankuta',
    photo: 'garden-dhankuta',
    line: 'Higher and cooler, in the cloud. Slow-grown leaf for our oolong.',
  },
];

const label =
  'text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ht-ink)]/55';
const heading =
  'font-[family-name:var(--font-tea)] text-[34px] leading-[1.08] tracking-tight sm:text-[44px]';

export default function HimalayanTeaHome() {
  const featured = TEAS.filter((t) => t.featured);

  return (
    <>
      <section className="relative isolate flex min-h-[38rem] items-end overflow-hidden sm:min-h-[44rem]">
        <Image
          src={`${ART}/hero.webp`}
          alt="A tea picker on the terraces of an Ilam garden at sunrise"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(16,20,15,0.72),rgba(16,20,15,0.15)_55%,transparent)]"
        />
        <div className="ht-rise mx-auto w-full max-w-6xl px-5 pb-14 text-[var(--ht-cream)] sm:pb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ht-cream)]/75">
            Single-estate tea from eastern Nepal
          </p>
          <h1 className="mt-4 max-w-[15ch] font-[family-name:var(--font-tea)] text-[44px] leading-[1.02] tracking-tight sm:text-[68px]">
            Tea from the hills, packed the week it’s picked.
          </h1>
          <p className="mt-5 max-w-[44ch] text-[16px] leading-relaxed text-[var(--ht-cream)]/80">
            First and second flush, green, oolong and chai, straight from the
            gardens of Ilam, Kanyam and Dhankuta.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex h-12 items-center gap-2 rounded-sm bg-[var(--ht-cream)] px-6 font-medium text-[var(--ht-ink)] transition-opacity hover:opacity-90"
            >
              Shop the teas
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/wholesale"
              className="inline-flex h-12 items-center rounded-sm px-6 font-medium ring-1 ring-inset ring-[var(--ht-cream)]/50 transition-colors hover:bg-[var(--ht-cream)]/10"
            >
              Wholesale price list
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--ht-ink)]/10">
        <dl className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:grid-cols-3 sm:gap-0">
          {FACTS.map(([term, line], i) => (
            <div
              key={term}
              className={
                i > 0
                  ? 'sm:border-l sm:border-[var(--ht-ink)]/10 sm:pl-8'
                  : 'sm:pr-8'
              }
            >
              <dt className="font-[family-name:var(--font-tea)] text-xl">
                {term}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-[var(--ht-ink)]/60">
                {line}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={label}>This season</p>
            <h2 className={`mt-2 ${heading}`}>Teas we are proud of</h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
          >
            See all eight
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((tea) => (
            <TeaCard key={tea.id} tea={tea} />
          ))}
        </div>
      </section>

      <section className="bg-[#ece6da]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="ht-reveal overflow-hidden rounded-sm">
            <Image
              src={`${ART}/hands.webp`}
              alt="A picker’s hands taking two leaves and a bud"
              width={1376}
              height={768}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className={label}>How it is made</p>
            <h2 className={`mt-2 ${heading}`}>From garden to cup</h2>
            <ol className="mt-8 border-t border-[var(--ht-ink)]/15">
              {STEPS.map(([title, body], i) => (
                <li
                  key={title}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 border-b border-[var(--ht-ink)]/15 py-5"
                >
                  <span className="font-[family-name:var(--font-tea)] text-lg text-[var(--ht-ink)]/40 tabular-nums">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ht-ink)]/65">
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section
        id="gardens"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:py-24"
      >
        <p className={label}>Where it grows</p>
        <h2 className={`mt-2 ${heading}`}>Our gardens</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {GARDENS.map((garden) => (
            <article key={garden.name} className="ht-reveal">
              <div className="overflow-hidden rounded-sm">
                <Image
                  src={`${ART}/${garden.photo}.webp`}
                  alt={`Tea bushes in ${garden.name}`}
                  width={1376}
                  height={768}
                  sizes="(min-width: 640px) 360px, 100vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <p className="mt-4 font-[family-name:var(--font-tea)] text-2xl">
                {garden.name}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ht-ink)]/65">
                {garden.line}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[var(--ht-green)] text-[var(--ht-cream)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ht-cream)]/60">
              For cafés, hotels and shops
            </p>
            <h2 className="mt-2 max-w-[16ch] font-[family-name:var(--font-tea)] text-[34px] leading-[1.08] tracking-tight sm:text-[44px]">
              Your own price list, ordered by the carton.
            </h2>
            <ul className="mt-8 border-t border-[var(--ht-cream)]/15 text-sm">
              <li className="border-b border-[var(--ht-cream)]/15 py-3.5 text-[var(--ht-cream)]/80">
                Invoices with your PAN and VAT
              </li>
              <li className="border-b border-[var(--ht-cream)]/15 py-3.5 text-[var(--ht-cream)]/80">
                Delivered across Nepal in 3–5 days
              </li>
            </ul>
            <Link
              href="/wholesale"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-sm bg-[var(--ht-cream)] px-6 font-medium text-[var(--ht-ink)] transition-opacity hover:opacity-90"
            >
              Open the wholesale page
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="ht-reveal overflow-hidden rounded-sm">
            <Image
              src={`${ART}/cafe.webp`}
              alt="Tea being poured at a café counter in Kathmandu"
              width={1376}
              height={768}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
