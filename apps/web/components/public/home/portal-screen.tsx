import { PORTAL_HOST, PREVIEW_HOST } from '@/lib/home/live-preview';

/**
 * What the laptop in the client-portal chapter shows: a client's project in
 * the portal, moving on its own. The progress bar fills, the current stage
 * pulses, updates from the engineer slide into the feed and the preview of
 * the site builds itself. Everything is drawn in HTML and moved with
 * transform and opacity only, so it costs the compositor almost nothing, and
 * every loop stops while the section is off screen (`OffscreenPause`).
 *
 * The project, the updates and the figures are the drawing's own data, like
 * the amounts on the payment slips — not a client.
 */
const STAGES = [
  { name: 'Plan', state: 'done' },
  { name: 'Design', state: 'done' },
  { name: 'Build', state: 'now' },
  { name: 'Launch', state: 'next' },
] as const;

const FEED = [
  { who: 'Engineer', text: 'Home page is built. Have a look.' },
  { who: 'Preview', text: `New build ready at ${PREVIEW_HOST}` },
  { who: 'You', text: 'Approved the menu page design.' },
  { who: 'Engineer', text: 'Booking form is next, then payments.' },
] as const;

export function PortalScreen() {
  return (
    <div className="portal-screen" aria-hidden="true">
      <div className="portal-screen__bar">
        <span className="portal-screen__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="portal-screen__url">{PORTAL_HOST}</span>
        <span className="portal-screen__live">
          <i /> Live
        </span>
      </div>

      <div className="portal-screen__body">
        <aside className="portal-screen__side">
          <span className="portal-screen__logo" />
          {[0, 1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className="portal-screen__nav"
              data-on={n === 0 ? '' : undefined}
            />
          ))}
        </aside>

        <div className="portal-screen__main">
          <div className="portal-screen__head">
            <div>
              <p className="portal-screen__eyebrow">Your project</p>
              <p className="portal-screen__title">Café website</p>
            </div>
            <div className="portal-screen__pct">
              <span>Building</span>
              <b>62%</b>
            </div>
          </div>

          <div className="portal-screen__track">
            <span className="portal-screen__fill" />
          </div>

          <ol className="portal-screen__stages">
            {STAGES.map((stage) => (
              <li key={stage.name} data-state={stage.state}>
                <i />
                {stage.name}
              </li>
            ))}
          </ol>

          <div className="portal-screen__grid">
            <div className="portal-screen__preview">
              <span className="portal-screen__mini-bar" />
              <span className="portal-screen__mini-hero" />
              <span className="portal-screen__mini-line" />
              <span className="portal-screen__mini-line portal-screen__mini-line--short" />
              <span className="portal-screen__mini-cards">
                <i />
                <i />
                <i />
              </span>
              <span className="portal-screen__scan" />
            </div>

            <ul className="portal-screen__feed">
              {FEED.map((item, i) => (
                <li key={item.text} style={{ '--i': i } as React.CSSProperties}>
                  <b>{item.who}</b>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
