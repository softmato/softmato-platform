import type { CSSProperties, ReactNode } from 'react';

import { ToneReveal } from '@/components/motion/tone-reveal';
import MagicBento, {
  type MagicBentoItem,
} from '@/components/react-bits/magic-bento';
import { Globe } from '@/components/three/globe';
import { cn } from '@/lib/cn';
import {
  BENTO_COPY,
  GLOBE_MARKERS,
  INTEGRATIONS_HEADING,
} from '@/lib/home/payments-bento';

import { IntegrationOrbit } from './integration-orbit';
import { PaymentActivity } from './payment-activity';
import { PaymentCardsArt } from './payment-cards-art';
import { PaymentFlow } from './payment-flow';

/**
 * Payments and integrations, as a bento: the one chapter on the page shaped as
 * a grid of unequal tiles (see `page.tsx` — each shape is used once).
 *
 * The grid is React Bits' MagicBento: the cursor lights the card edges, even
 * across neighbouring cards, a soft spotlight follows it inside the card, and
 * a click sends a ring of light across the grid. Its lights are tinted with
 * the brand emerald and its surfaces read the page's own tokens (`BENTO_VARS`),
 * so it follows light and dark like the cards it replaced.
 *
 * Each tile is still a small live picture of one thing we do with its caption
 * underneath — cards bob, the beam sweeps, the feed ticks, the icons orbit,
 * the globe turns — and every one of them stops when it is off screen.
 * A tile with somewhere to go is a link as a whole; its call to action is the
 * line under the caption.
 *
 * Below about 1000px the grid goes to two columns, then one.
 */
export function PaymentsSection() {
  const items: MagicBentoItem[] = [
    {
      id: 'wallets',
      href: BENTO_COPY.wallets.href,
      colSpan: 3,
      content: (
        <Tile
          copy={BENTO_COPY.wallets}
          className="lg:my-auto lg:w-[45%]"
          art={
            <PaymentCardsArt className="absolute inset-x-0 top-0 h-3/5 lg:inset-y-0 lg:left-auto lg:h-full lg:w-[55%]" />
          }
        />
      ),
    },
    {
      id: 'flow',
      href: BENTO_COPY.flow.href,
      colSpan: 2,
      content: (
        <Tile
          copy={BENTO_COPY.flow}
          art={
            <div className="absolute inset-x-6 top-6 [mask-image:linear-gradient(to_bottom,#000_88%,transparent)]">
              <PaymentFlow />
            </div>
          }
        />
      ),
    },
    {
      id: 'activity',
      rowSpan: 2,
      content: <Tile copy={BENTO_COPY.activity} art={<PaymentActivity />} />,
    },
    {
      id: 'integrations',
      href: BENTO_COPY.integrations.href,
      content: (
        <Tile copy={BENTO_COPY.integrations} art={<IntegrationOrbit />} />
      ),
    },
    {
      id: 'hosting',
      content: (
        <Tile
          copy={BENTO_COPY.hosting}
          art={
            <div className="absolute inset-x-0 top-0 h-[70%] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">
              <Globe
                markers={GLOBE_MARKERS}
                className="absolute left-1/2 top-4 w-[118%] max-w-[26rem] -translate-x-1/2"
              />
            </div>
          }
        />
      ),
    },
  ];

  return (
    <section className="stage px-6 pb-24 pt-20 sm:pb-32 sm:pt-24">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-[40rem] text-center">
          <p className="eyebrow">Payments &amp; integrations</p>
          <ToneReveal
            sentence={INTEGRATIONS_HEADING}
            className="headline mx-auto mt-6 max-w-[16ch] text-[clamp(2rem,5.2vw,3.75rem)] leading-[1.06]"
          />
        </div>

        <MagicBento
          items={items}
          columns={3}
          minCellWidth={300}
          rowHeight={368}
          gap={16}
          radius={24}
          theme="light"
          glowColor="#10b981"
          spotlightRadius={320}
          enableBorderGlow
          enableSpotlight
          clickEffect
          textAutoHide={false}
          className="mt-14"
          style={BENTO_VARS}
        />
      </div>
    </section>
  );
}

/**
 * MagicBento's light theme, re-pointed at the site's tokens so the cards
 * match the page (and follow it into dark mode). The fill is the one the old bento cards had.
 */
const BENTO_VARS = {
  '--mb-surface':
    'radial-gradient(120% 120% at 50% 0%, color-mix(in oklab, var(--primary) 5%, var(--surface-strong)) 0%, var(--surface-strong) 62%, color-mix(in oklab, var(--surface-strong) 82%, var(--background)) 100%)',
  '--mb-edge': 'var(--border)',
  '--mb-highlight': 'transparent',
  '--mb-shadow':
    '0 24px 48px -34px color-mix(in oklab, var(--foreground) 45%, transparent)',
  '--mb-ink': 'var(--foreground)',
  '--mb-muted': 'var(--muted-foreground)',
  '--mb-line': 'var(--border)',
  '--mb-focus': 'var(--ring)',
} as CSSProperties;

type TileCopy = {
  readonly name: string;
  readonly description: string;
  readonly cta?: string;
};

/**
 * One tile's inside: the picture (absolutely placed by the caller, against the
 * whole card) with the caption pinned to the bottom.
 */
function Tile({
  copy,
  art,
  className,
}: {
  copy: TileCopy;
  art: ReactNode;
  className?: string;
}) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {art}
      </div>
      <div
        className={cn('relative z-10 mt-auto flex flex-col gap-1.5', className)}
      >
        <h3 className="headline text-[clamp(1.15rem,1.7vw,1.4rem)]">
          {copy.name}
        </h3>
        <p className="max-w-md text-[14px] leading-relaxed text-muted-foreground">
          {copy.description}
        </p>
        {copy.cta && (
          <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary">
            {copy.cta}
            <svg
              viewBox="0 0 15 15"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <path d="M8.5 3.5 12.5 7.5 8.5 11.5M12.5 7.5h-10" />
            </svg>
          </span>
        )}
      </div>
    </>
  );
}
