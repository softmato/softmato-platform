import type { CSSProperties } from 'react';
import {
  ArrowLeft,
  Bell,
  ChartCandlestick,
  ChartPie,
  ChevronRight,
  Coins,
  Droplets,
  Landmark,
  Mail,
  Search,
  Settings,
  ShieldCheck,
  Wallet,
  Repeat,
  type LucideIcon,
} from 'lucide-react';

import { k } from './parts';

/**
 * A trading dashboard in the dark navy style the founder sent (2026-12-06):
 * icon sidebar with counts, search bar, the "Trade" page with a ticker strip,
 * chart tabs and ranges, candles with wicks over volume bars, and open
 * positions with their stop and target bars. Every figure is made up.
 */
const MENU: [LucideIcon, string][] = [
  [ChartPie, 'Markets'],
  [ChartCandlestick, 'Trading'],
  [Wallet, 'Wallet'],
  [Landmark, 'Loans'],
  [ShieldCheck, 'Vaults'],
  [Coins, 'Portfolio'],
  [Droplets, 'Liquidity pools'],
  [Repeat, 'Swap'],
];

/** A made-up price walk, fixed so the server and browser draw the same. */
const CANDLES = Array.from({ length: 48 }, (_, i) => {
  const mid = 30 + i * 0.9 + Math.sin(i * 0.55) * 9 + Math.sin(i * 1.9) * 4;
  const up = Math.sin(i * 1.3 + 0.4) > -0.15;
  const body = 5 + ((i * 7) % 9);
  const wick = body + 3 + ((i * 5) % 6);
  const vol = 25 + ((i * 37) % 70);
  return { mid: Math.round(mid), body, wick, up, vol };
});

const TICKER = [
  ['Mark', '2,748.35'],
  ['Index', '2,748.3'],
  ['Turnover / Countdown', '4.2 Ar / 00:38:34'],
  ['24H Change', '−11.60 −0.44%', 'down'],
  ['24H High / Low', '2,771 / 2,735'],
  ['24H Volume', '335K / 3.35 Ar'],
] as const;

const POSITIONS = [
  {
    sym: 'NABIL',
    state: 'Complete',
    type: 'Short',
    size: '10',
    entry: '512',
    margin: '5,120',
    use: '23.11%',
  },
  {
    sym: 'NTC',
    state: 'Open',
    type: 'Long',
    size: '14',
    entry: '890',
    margin: '12,460',
    use: '31.77%',
  },
] as const;

export function TradingSite() {
  return (
    <div className="site tb">
      <aside className="tb__side">
        <b className="tb__brand">
          <i className="tb__logo" />
          Tradeboard
          <ArrowLeft className="tb__back" />
        </b>
        <small>Pages</small>
        {MENU.map(([Icon, label], i) => (
          <span key={label} data-on={i === 1 ? '' : undefined} style={k(i)}>
            <Icon />
            {label}
            <em>1</em>
            <ChevronRight />
          </span>
        ))}
      </aside>

      <div className="tb__main">
        <div className="tb__top">
          <span className="tb__search">
            <Search />
            Search
          </span>
          <Bell />
          <Mail />
          <i className="tb__avatar">AK</i>
          <span className="tb__who">
            <b>Aarav K.</b>
            <small>Portfolio account</small>
          </span>
        </div>

        <h4 className="tb__title">Trade</h4>

        <div className="tb__ticker">
          <span className="tb__pair">
            <b>
              <em>2,748.35</em> NEPSE ▾
            </b>
            <small>Index</small>
          </span>
          {TICKER.map(([l, v, d]) => (
            <span key={l}>
              <small>{l}</small>
              <b data-down={d ? '' : undefined}>{v}</b>
            </span>
          ))}
          <Settings className="tb__gear" />
        </div>

        <div className="tb__chart">
          <div className="tb__tabs">
            <span>
              <em data-on="">Chart</em>
              <em>Depth</em>
              <em>Volume</em>
              <em>Details</em>
            </span>
            <span>
              {['1D', '7D', '1M', '3M', '6M', '1Y', 'ALL'].map((r, i) => (
                <em key={r} data-on={i === 0 ? '' : undefined}>
                  {r}
                </em>
              ))}
            </span>
          </div>
          <div className="tb__candles">
            {CANDLES.map((c, i) => (
              <i
                key={i}
                data-up={c.up ? '' : undefined}
                style={
                  {
                    '--m': `${c.mid}%`,
                    '--b': `${c.body}%`,
                    '--w': `${c.wick}%`,
                    '--v': `${c.vol}%`,
                    '--c': i,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>

        <span className="tb__filter">Open, Pending, Cancelled ▾</span>

        {POSITIONS.map((p) => (
          <div key={p.sym} className="tb__pos">
            <span className="tb__pos-head">
              <i />
              <b>{p.sym}</b>
              <em data-open={p.state === 'Open' ? '' : undefined}>{p.state}</em>
            </span>
            {[
              ['Type', p.type],
              ['Size', p.size],
              ['Entry Price', p.entry],
              ['Margin', p.margin],
              ['Margin (Usage)', p.use],
            ].map(([l, v]) => (
              <span key={l}>
                <small>{l}</small>
                <b data-side={l === 'Type' ? p.type : undefined}>{v}</b>
              </span>
            ))}
            <span className="tb__range">
              <small>
                <span>(−2.1%)</span>
                <span>(+7.5%)</span>
              </small>
              <i data-long={p.type === 'Long' ? '' : undefined} />
              <small>
                <span>SL 1/2</span>
                <span>PNL −315.2 (−1.8%)</span>
                <span>TP 1/2</span>
              </small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
