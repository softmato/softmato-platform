import { ProviderMark } from '@/components/brand/provider-mark';
import { Drift } from '@/components/motion/drift';
import { cn } from '@/lib/cn';
import { ACTIVITY } from '@/lib/home/payments-bento';

/**
 * Three payment slips suspended over the wide card, one per wallet we take:
 * the wallet's real mark, "Paid", the amount and where it was paid. The
 * amounts and places are the activity feed's own rows (`ACTIVITY`), so the
 * two pictures tell the same story — drawn data, not a claim about volume.
 *
 * Three motions, one per nested element so no two tweens share a transform:
 * `Drift` bobs each slip on its own period so they never move in step; the
 * slip's own transform fans the stack apart when the reader hovers the bento
 * card (`.group:hover` in the CSS); and the tilt is a custom property the hover
 * reads, so the fan is one transition rather than a keyframe.
 */
const PAYMENTS = ACTIVITY.flatMap((item) =>
  item.kind === 'payment' ? [item] : [],
);

const LAYERS = [
  {
    tone: 'ink',
    x: '4%',
    y: '34%',
    tilt: -16,
    fan: -18,
    drift: 10,
    period: 6.5,
  },
  { tone: 'glow', x: '30%', y: '8%', tilt: 8, fan: 0, drift: 14, period: 7.8 },
  {
    tone: 'glass',
    x: '56%',
    y: '30%',
    tilt: 20,
    fan: 22,
    drift: 8,
    period: 5.9,
  },
] as const;

export function PaymentCardsArt({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none max-sm:scale-[0.86]', className)}
    >
      {LAYERS.map((layer, i) => {
        const payment = PAYMENTS[i];
        if (!payment) return null;
        return (
          <div
            key={layer.tone}
            className="absolute w-[44%] max-w-[17rem]"
            style={{ left: layer.x, top: layer.y }}
          >
            <Drift distance={layer.drift} duration={layer.period}>
              <div
                className={cn('pay-card', `pay-card--${layer.tone}`)}
                style={
                  {
                    '--tilt': `${layer.tilt}deg`,
                    '--fan': `${layer.fan}px`,
                  } as React.CSSProperties
                }
              >
                <div className="pay-card__row">
                  <span className="pay-card__mark">
                    <ProviderMark id={payment.wallet} size={26} alt="" />
                  </span>
                  <span className="pay-card__status">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    Paid
                  </span>
                </div>

                <span>
                  <span className="pay-card__label">Amount</span>
                  <span className="pay-card__amount numeric">
                    {payment.amount}
                  </span>
                </span>

                <span className="pay-card__where">{payment.where}</span>
              </div>
            </Drift>
          </div>
        );
      })}
    </div>
  );
}
