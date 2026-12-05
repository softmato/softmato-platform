import { Fragment } from 'react';

import { ProviderMark } from '@/components/brand/provider-mark';

/**
 * What the laptop in the client-portal chapter shows: the kinds of site we
 * build, one after another — an agency, a café, an AI SaaS, an online store,
 * a trading dashboard, a shop with checkout, a fintech and a piece of
 * software (the founder's list and four styles they sent as reference,
 * 2026-12-06; drawn by us in those styles, not copies of anyone's site). Each is a small site drawn in HTML on our own photos; the
 * switch is one CSS loop per slide (opacity and transform only), so it costs
 * nothing between frames and stops off screen (`OffscreenPause`).
 *
 * A tag in the corner keeps the chapter's point: whatever we are building,
 * the client follows it live in their portal.
 *
 * Every name, price and figure is the drawing's own data, not a client.
 */
const SLIDES = [
  { key: 'agency', url: 'brightside.softmato.com', Site: AgencySite },
  { key: 'cafe', url: 'brew-lane.softmato.com', Site: CafeSite },
  { key: 'growth', url: 'bazaar-ai.softmato.com', Site: GrowthSite },
  { key: 'store', url: 'kapada.softmato.com', Site: StoreSite },
  { key: 'trade', url: 'tradeboard.softmato.com', Site: TradingSite },
  { key: 'shop', url: 'gadget-ghar.softmato.com', Site: ShopSite },
  { key: 'fintech', url: 'paisa.softmato.com', Site: FintechSite },
  { key: 'software', url: 'stockpilot.softmato.com', Site: SoftwareSite },
] as const;

/** Candles for the trading board: a made-up walk, fixed so SSR matches. */
const CANDLES = Array.from({ length: 34 }, (_, i) => {
  const base = 12 + i * 1.7 + Math.sin(i * 0.9) * 10 + Math.sin(i * 2.3) * 5;
  const up = Math.sin(i * 1.7) > -0.2;
  const body = 8 + ((i * 7) % 12);
  return { y: Math.round(base), h: body, up };
});

export function SiteShowcase() {
  return (
    <div className="showcase" aria-hidden="true">
      {SLIDES.map(({ key, url, Site }, i) => (
        <div
          key={key}
          className="showcase__slide"
          style={{ '--i': i } as React.CSSProperties}
        >
          <div className="showcase__chrome">
            <span className="showcase__dots">
              <i />
              <i />
              <i />
            </span>
            <span className="showcase__url">{url}</span>
          </div>
          <div className="showcase__page">
            <Site />
          </div>
        </div>
      ))}

      <div className="showcase__tag">
        <i />
        <span>
          Live in your portal · <b>Build 62%</b>
        </span>
      </div>
    </div>
  );
}

/** A photo in a clipping frame, so it can drift in (scale) without spilling. */
function Photo({ src, className }: { src: string; className?: string }) {
  return (
    <span className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/** A headline whose words rise out of a mask, one after another. */
function Title({ text }: { text: string }) {
  return (
    <h4>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span className="site__w">
            <span style={{ '--w': i } as React.CSSProperties}>{w}</span>
          </span>{' '}
        </Fragment>
      ))}
    </h4>
  );
}

function CafeSite() {
  return (
    <div className="site site--cafe">
      <Photo src="/home/photos/cafe.webp" className="site__bg" />
      <nav className="site__nav">
        <b>Brew Lane</b>
        <span>Menu</span>
        <span>Visit</span>
        <em>Order ahead</em>
      </nav>
      <div className="site__hero site__hero--over">
        <Title text="Fresh roasts, every morning." />
        <p className="site__lede">Thamel · open 7am to 8pm</p>
        <em className="site__cta">See the menu</em>
      </div>
      <div className="site__row site__row--menu">
        {[
          ['Flat white', 'NPR 280'],
          ['Masala chai', 'NPR 150'],
          ['Almond croissant', 'NPR 320'],
        ].map(([n, p]) => (
          <span key={n} className="site__card">
            {n}
            <b>{p}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function StoreSite() {
  return (
    <div className="site site--store">
      <nav className="site__nav">
        <b>Kapada</b>
        <span>New</span>
        <span>Women</span>
        <span>Men</span>
        <em>Bag (2)</em>
      </nav>
      <div className="site__banner">
        <Photo src="/home/photos/social-shoot.webp" className="site__photo" />
        <div>
          <p className="site__kicker">Winter edit</p>
          <Title text="Handwoven, made in Nepal." />
          <em className="site__cta">Shop now</em>
        </div>
      </div>
      <div className="site__grid">
        {[
          ['shawl', 'Pashmina shawl', 'NPR 4,800'],
          ['topi', 'Dhaka topi', 'NPR 950'],
          ['jacket', 'Wool jacket', 'NPR 6,200'],
          ['bag', 'Felt bag', 'NPR 1,400'],
        ].map(([k, n, p]) => (
          <span key={k} className="site__product">
            {/* Product shots made in Google Flow (2026-12-06). */}
            <Photo src={`/home/photos/kapada-${k}.webp`} className="site__shot" />
            <span>{n}</span>
            <b>{p}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function ShopSite() {
  return (
    <div className="site site--shop">
      <nav className="site__nav">
        <b>Gadget Ghar</b>
        <span>Phones</span>
        <span>Laptops</span>
        <span>Audio</span>
        <em>Cart (1)</em>
      </nav>
      <div className="site__product-page">
        <Photo src="/home/photos/phone-shop-app.webp" className="site__photo" />
        <div className="site__buy">
          <p className="site__kicker">In stock · free delivery in the valley</p>
          <Title text="Smartphone 128 GB" />
          <p className="site__price">NPR 24,999</p>
          <p className="site__lede">Pay with</p>
          <span className="site__wallets">
            <span>
              <ProviderMark id="esewa" size={14} />
            </span>
            <span>
              <ProviderMark id="khalti" size={14} />
            </span>
            <span>
              <ProviderMark id="fonepay" size={12} />
            </span>
          </span>
          <em className="site__cta site__cta--wide">Buy now</em>
        </div>
      </div>
    </div>
  );
}

function SoftwareSite() {
  return (
    <div className="site site--software">
      <aside className="site__side">
        <b>StockPilot</b>
        {['Dashboard', 'Stock', 'Orders', 'Suppliers', 'Reports'].map(
          (t, i) => (
            <span key={t} data-on={i === 1 ? '' : undefined}>
              {t}
            </span>
          ),
        )}
      </aside>
      <div className="site__app">
        <div className="site__kpis">
          {[
            ['Items', '1,284'],
            ['Low stock', '12'],
            ['Orders today', '46'],
          ].map(([l, v]) => (
            <span key={l}>
              {l}
              <b>{v}</b>
            </span>
          ))}
        </div>
        <div className="site__table">
          {[
            ['Rice 25 kg', '84', 'ok'],
            ['Cooking oil 1 L', '9', 'low'],
            ['Sugar 1 kg', '120', 'ok'],
            ['Tea 500 g', '6', 'low'],
            ['Lentils 1 kg', '57', 'ok'],
          ].map(([n, q, s]) => (
            <span key={n} data-state={s}>
              <span>{n}</span>
              <span>{q}</span>
              <i>{s === 'low' ? 'Reorder' : 'In stock'}</i>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function AgencySite() {
  return (
    <div className="site site--agency">
      <p className="site__topbar">
        <span>Talk to us · 01-5550167</span>
        <span>Sun – Fri 10:00 – 18:00</span>
      </p>
      <nav className="site__nav">
        <b>Brightside</b>
        <span>About</span>
        <span>Services</span>
        <span>Work</span>
        <em>Start a campaign</em>
      </nav>
      <div className="site__hero">
        <div>
          <p className="site__kicker">Marketing agency</p>
          <Title text="Get Kathmandu talking about your brand." />
          <em className="site__cta">See our work</em>
        </div>
        <div className="site__stage">
          <Photo src="/home/photos/team.webp" className="site__photo" />
          <span className="site__chip site__chip--a">
            Campaigns live<b>32</b>
          </span>
          <span className="site__chip site__chip--b">
            Reach this month<b>+48%</b>
          </span>
        </div>
      </div>
      <div className="site__row">
        <span className="site__card">
          <i />
          Social media
        </span>
        <span className="site__card">
          <i />
          Brand design
        </span>
        <span className="site__card site__card--dark">
          <i />
          Business growth
        </span>
      </div>
    </div>
  );
}

function GrowthSite() {
  return (
    <div className="site site--growth">
      <nav className="site__nav">
        <b>✦ Bazaar AI</b>
        <span>Features</span>
        <span>Pricing</span>
        <span>Resources</span>
        <em>Get in touch</em>
      </nav>
      <div className="site__hero site__hero--center">
        <Title text="Grow your online store with AI that never sleeps." />
        <p className="site__lede">
          Track sales, fix weak pages and bring in buyers, from one dashboard.
        </p>
        <em className="site__cta">Start free trial</em>
      </div>
      <div className="site__ridge">
        <Photo src="/home/photos/himalaya-kathmandu.webp" className="site__bg" />
        <span className="site__chip site__chip--a">
          Total sales<b>NPR 12.4L</b>
        </span>
        <span className="site__chip site__chip--b">
          AI insight<b>+15% checkout</b>
        </span>
      </div>
    </div>
  );
}

function TradingSite() {
  return (
    <div className="site site--trade">
      <aside className="site__side">
        <b>Tradeboard</b>
        {['Markets', 'Trading', 'Wallet', 'Portfolio', 'Swap'].map((t, i) => (
          <span key={t} data-on={i === 1 ? '' : undefined}>
            {t}
          </span>
        ))}
      </aside>
      <div className="site__app">
        <div className="site__ticker">
          <span>
            <b>NEPSE</b> 2,748.35
          </span>
          <span>
            24h<b className="is-down">−0.44%</b>
          </span>
          <span>
            High / Low<b>2,771 / 2,735</b>
          </span>
          <span>
            Volume<b>3.35 Ar</b>
          </span>
        </div>
        <div className="site__chart">
          {CANDLES.map((c, i) => (
            <i
              key={i}
              data-up={c.up ? '' : undefined}
              style={
                {
                  '--y': `${c.y}%`,
                  '--h': `${c.h}%`,
                  '--c': i,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className="site__orders">
          <span>
            NABIL <em>Buy</em> 120 @ 512
          </span>
          <span>
            NTC <em data-sell="">Sell</em> 40 @ 890
          </span>
        </div>
      </div>
    </div>
  );
}

function FintechSite() {
  return (
    <div className="site site--fintech">
      <nav className="site__nav">
        <b>◎ Paisa</b>
        <span>Business</span>
        <span>Pricing</span>
        <span>Features</span>
        <em>Sign up</em>
      </nav>
      <div className="site__hero">
        <div>
          <Title text="Take control of your business money." />
          <p className="site__lede">
            Take payments, track spending and see every rupee in one place.
          </p>
          <span className="site__ctas">
            <em className="site__cta">Get started</em>
            <em className="site__cta site__cta--ghost">See details</em>
          </span>
        </div>
        <div className="site__stage">
          <Photo src="/home/photos/qr-payment.webp" className="site__photo" />
          <span className="site__chip site__chip--a">
            Balance<b>NPR 1,55,600</b>
          </span>
          <span className="site__chip site__chip--b">
            Paid by QR today<b>86</b>
          </span>
        </div>
      </div>
    </div>
  );
}
