import { Plus } from 'lucide-react';

import { ProviderMark } from '@/components/brand/provider-mark';

import { Cutout, Title, k } from './parts';

/**
 * A money app in the mint fintech style the founder sent (2026-12-06): a
 * light nav with a black sign-up, a bold two-line headline with two buttons,
 * the person in front of a soft circle with a round "years" badge, a plus
 * button and a rate card, then a strip of the wallets it takes. The strip
 * names real payment marks only as what the drawing accepts, never as
 * customers; every figure is the drawing's own.
 */
export function FintechSite() {
  return (
    <div className="site pf">
      <nav className="pf__nav">
        <i className="pf__logo">
          <i />
          <i />
          <i />
        </i>
        <span data-on="">Business</span>
        <span>Pricing</span>
        <span>Features</span>
        <span>About</span>
        <b>Log in</b>
        <em>Sign up</em>
      </nav>

      <div className="pf__hero">
        <div className="pf__copy">
          <Title text="Take Control of Your / Business Money." />
          <p>
            Your all-in-one place for smarter business money. Take payments,
            track spending, set goals and decide with clarity and ease.
          </p>
          <span className="pf__btns">
            <em>Get Started</em>
            <em data-ghost="">See Details</em>
          </span>
        </div>

        <div className="pf__stage">
          <span className="pf__circle" />
          <Cutout
            src="/home/photos/fintech-founder.webp"
            className="pf__person"
          />
          <i className="pf__plus" style={k(6)}>
            <Plus />
          </i>
          <svg
            className="pf__badge"
            viewBox="0 0 100 100"
            aria-hidden="true"
            style={k(7)}
          >
            <defs>
              <path
                id="pf-ring"
                d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0"
              />
            </defs>
            <circle cx="50" cy="50" r="49" />
            <text>
              <textPath href="#pf-ring">
                YEARS OF EXPERIENCE · IN FINANCE · CONSULTING ·
              </textPath>
            </text>
            <text x="50" y="58" textAnchor="middle" className="pf__badge-n">
              12<tspan dy="-8">+</tspan>
            </text>
          </svg>
          <span className="pf__rate" style={k(8)}>
            <small>
              Finance Rate <b>78%</b>
            </small>
            <svg
              viewBox="0 0 100 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M2 30 C10 6 16 6 22 24 S32 38 40 22 S52 2 60 22 S72 36 78 18 S90 8 98 14" />
            </svg>
          </span>
        </div>
      </div>

      <div className="pf__strip">
        <p>Take payments from every wallet your customers already use</p>
        <span>
          <ProviderMark id="esewa" size={18} />
          <ProviderMark id="khalti" size={18} />
          <ProviderMark id="fonepay" size={15} />
          <b>Bank transfer</b>
          <b>Card</b>
        </span>
      </div>
    </div>
  );
}
