import { Fragment } from 'react';

import { ProviderMark } from '@/components/brand/provider-mark';

/**
 * What the laptop in the client-portal chapter shows: six kinds of site we
 * build, one after another — a business, a café, an online store, a shop
 * with checkout, a SaaS product and a piece of software (the founder's list,
 * 2026-12-06). Each is a small site drawn in HTML on our own photos; the
 * switch is one CSS loop per slide (opacity and transform only), so it costs
 * nothing between frames and stops off screen (`OffscreenPause`).
 *
 * A tag in the corner keeps the chapter's point: whatever we are building,
 * the client follows it live in their portal.
 *
 * Every name, price and figure is the drawing's own data, not a client.
 */
const SLIDES = [
  { key: 'business', url: 'summit-co.softmato.com', Site: BusinessSite },
  { key: 'cafe', url: 'brew-lane.softmato.com', Site: CafeSite },
  { key: 'store', url: 'kapada.softmato.com', Site: StoreSite },
  { key: 'shop', url: 'gadget-ghar.softmato.com', Site: ShopSite },
  { key: 'saas', url: 'ledgerly.softmato.com', Site: SaasSite },
  { key: 'software', url: 'stockpilot.softmato.com', Site: SoftwareSite },
] as const;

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

function BusinessSite() {
  return (
    <div className="site site--business">
      <nav className="site__nav">
        <b>Summit &amp; Co.</b>
        <span>Services</span>
        <span>About</span>
        <span>Contact</span>
        <em>Book a call</em>
      </nav>
      <div className="site__hero">
        <div>
          <p className="site__kicker">Accounting · Kathmandu</p>
          <Title text="Books, tax and payroll, handled." />
          <p className="site__lede">
            Clear monthly reports for growing businesses.
          </p>
          <em className="site__cta">Get a free review</em>
        </div>
        <Photo src="/home/photos/team.webp" className="site__photo" />
      </div>
      <div className="site__row">
        {['Bookkeeping', 'VAT & tax', 'Payroll'].map((t) => (
          <span key={t} className="site__card">
            <i />
            {t}
          </span>
        ))}
      </div>
    </div>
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
          ['Pashmina shawl', 'NPR 4,800'],
          ['Dhaka topi', 'NPR 950'],
          ['Wool jacket', 'NPR 6,200'],
          ['Felt bag', 'NPR 1,400'],
        ].map(([n, p], i) => (
          <span key={n} className="site__product">
            <i data-tone={i} />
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

function SaasSite() {
  return (
    <div className="site site--saas">
      <nav className="site__nav">
        <b>Ledgerly</b>
        <span>Product</span>
        <span>Pricing</span>
        <span>Docs</span>
        <em>Start free</em>
      </nav>
      <div className="site__hero site__hero--center">
        <p className="site__kicker">Billing for Nepali businesses</p>
        <Title text="Invoices that send and chase themselves." />
        <em className="site__cta">Try it free</em>
      </div>
      <div className="site__panel">
        <div className="site__bars">
          {[42, 58, 50, 70, 64, 82, 76, 94].map((h, i) => (
            <i
              key={i}
              style={{ '--h': h / 100, '--b': i } as React.CSSProperties}
            />
          ))}
        </div>
        <div className="site__stats">
          <span>
            Paid this month<b>NPR 8.4L</b>
          </span>
          <span>
            Overdue<b>3</b>
          </span>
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
