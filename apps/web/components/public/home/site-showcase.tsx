import { ProviderMark } from '@/components/brand/provider-mark';

import { Photo, Title } from './showcase/parts';
import { AgencySite } from './showcase/site-agency';
import { FintechSite } from './showcase/site-fintech';
import { GrowthSite } from './showcase/site-growth';
import { TradingSite } from './showcase/site-trading';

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

/**
 * `bare` drops the per-slide address bar and the corner tag, for when the
 * sites fill a real browser frame (the portal demo's live preview).
 */
export function SiteShowcase({ bare = false }: { bare?: boolean }) {
  return (
    <div
      className={bare ? 'showcase showcase--bare' : 'showcase'}
      aria-hidden="true"
    >
      {SLIDES.map(({ key, url, Site }, i) => (
        <div
          key={key}
          className="showcase__slide"
          style={{ '--i': i } as React.CSSProperties}
        >
          {bare ? null : (
            <div className="showcase__chrome">
              <span className="showcase__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="showcase__url">{url}</span>
            </div>
          )}
          <div className="showcase__page">
            <Site />
          </div>
        </div>
      ))}

      {bare ? null : (
        <div className="showcase__tag">
          <i />
          <span>
            Live in your portal · <b>Build 62%</b>
          </span>
        </div>
      )}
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
          ['shawl', 'Pashmina shawl', 'NPR 4,800'],
          ['topi', 'Dhaka topi', 'NPR 950'],
          ['jacket', 'Wool jacket', 'NPR 6,200'],
          ['bag', 'Felt bag', 'NPR 1,400'],
        ].map(([k, n, p]) => (
          <span key={k} className="site__product">
            {/* Product shots made in Google Flow (2026-12-06). */}
            <Photo
              src={`/home/photos/kapada-${k}.webp`}
              className="site__shot"
            />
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
