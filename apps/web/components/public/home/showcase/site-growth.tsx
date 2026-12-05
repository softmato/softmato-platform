import { Lightbulb } from 'lucide-react';

import { Cutout, Title, k } from './parts';

/**
 * An AI tool for online stores in the warm orange style the founder sent
 * (2026-12-06): soft rings behind a centred serif headline, an orange button,
 * then a phone the person leans out of, snowy peaks across the bottom and
 * floating cards for sales, an AI tip, trending products and traffic.
 * Names and figures are the drawing's own.
 */
export function GrowthSite() {
  return (
    <div className="site gr">
      <nav className="gr__nav">
        <b>
          <i>✦</i> Bazaar AI
        </b>
        <span data-on="">Home</span>
        <span>Features</span>
        <span>Resources</span>
        <span>Pricing</span>
        <em>Get in Touch</em>
      </nav>

      <div className="gr__hero">
        <Title text="Grow Your Online Store Faster / with AI-Powered Automation" />
        <p>
          Track sales, fix weak product pages and bring in buyers effortlessly.
          <br />
          All your store tools working together in one simple dashboard.
        </p>
        <em className="gr__btn">Start Free Trial</em>
      </div>

      <div className="gr__visual">
        <span className="gr__glow" />
        <span className="gr__phone" />
        <Cutout
          src="/home/photos/growth-presenter.webp"
          className="gr__person"
        />
        <Cutout
          src="/home/photos/growth-mountains.webp"
          className="gr__peaks"
        />

        <span className="gr__card gr__sale" style={k(5)}>
          <span className="gr__bars">
            {[40, 70, 55, 90, 62].map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </span>
          <span>
            <small>Total Sale</small>
            <b>NPR 12.4L</b>
          </span>
        </span>

        <span className="gr__card gr__tip" style={k(7)}>
          <i className="gr__bulb">
            <Lightbulb />
          </i>
          <span>
            <b>AI Insights</b>
            <small>Checkout up 15% with smart bundles</small>
          </span>
        </span>

        <span className="gr__card gr__trend" style={k(8)}>
          <b>Trending Product</b>
          <span className="gr__thumbs">
            {['shawl', 'topi', 'bag'].map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                src={`/home/photos/kapada-${p}.webp`}
                alt=""
                loading="lazy"
              />
            ))}
          </span>
        </span>

        <span className="gr__card gr__traffic" style={k(6)}>
          <b>Traffic Overview</b>
          <svg
            viewBox="0 0 100 50"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 40 C10 30 18 44 28 34 S44 12 54 26 S70 42 80 20 S94 14 100 18" />
            <path
              d="M0 46 C12 42 20 36 32 40 S50 30 60 36 S78 30 100 28"
              data-b=""
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
