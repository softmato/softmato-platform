import { Cutout, Photo, Title, k } from './parts';

/**
 * A marketing agency in the teal-and-lime style the founder sent (2026-12-06):
 * contact bar, nav with a dark button, a three-line headline over a faint grid,
 * a lime card the person stands out of with two floating stat cards, then the
 * top of the "about" section. Names and figures are the drawing's own.
 */
export function AgencySite() {
  return (
    <div className="site zf">
      <p className="zf__bar">
        <span>☎ Talk with us: 01-5550167</span>
        <span>✉ hello@brightside.np</span>
        <span className="zf__bar-end">
          ◷ Sun – Fri 10:00 – 18:00
          <i>f</i>
          <i>x</i>
          <i>in</i>
        </span>
      </p>

      <nav className="zf__nav">
        <b>
          <i className="zf__logo" />
          Brightside
        </b>
        <span>Home ▾</span>
        <span>About</span>
        <span>Services</span>
        <span>Pages ▾</span>
        <span>Blog</span>
        <span className="zf__login">◌ Log in</span>
        <em>Get a free plan</em>
      </nav>

      <div className="zf__hero">
        <div className="zf__copy">
          <p className="zf__kicker">Marketing Agency</p>
          <Title text="Get Kathmandu / Talking About / Your Brand" />
          <p className="zf__lede">
            Where social media meets real local reach. We plan, shoot and run
            campaigns that get people in Nepal talking.
          </p>
          <em className="zf__btn">Know About Us</em>
        </div>

        <div className="zf__stage">
          <span className="zf__card" />
          <Cutout
            src="/home/photos/agency-megaphone.webp"
            className="zf__person"
          />
          <span className="zf__chip zf__chip--a" style={k(6)}>
            <i className="zf__chip-icon" />
            <small>Total Campaigns</small>
            <b>32</b>
            <i className="zf__plus">+</i>
          </span>
          <span className="zf__chip zf__chip--b" style={k(8)}>
            <small>Brand Performance</small>
            <i className="zf__donut" />
            {[
              ['Instagram', '38.6%'],
              ['Facebook', '22.5%'],
              ['TikTok', '30.8%'],
              ['YouTube', '8.1%'],
            ].map(([n, v]) => (
              <span key={n} className="zf__legend">
                <i />
                {n}
                <b>{v}</b>
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className="zf__about">
        <div>
          <p className="zf__kicker">About Our Agency</p>
          <h5>
            Marketing That Moves
            <br />
            People Across Nepal
          </h5>
        </div>
        <p className="zf__lede">
          From Thamel cafés to national brands, we connect businesses with the
          creators and channels their buyers already follow.
        </p>
      </div>

      <div className="zf__bento">
        <Photo src="/home/photos/team.webp" className="zf__bento-photo" />
        <span className="zf__bento-card">
          <b>We Work With Local Creators</b>
          <small>Photographers, writers and voices your buyers trust.</small>
          <small className="zf__more">Learn More →</small>
        </span>
        <span className="zf__bento-stats">
          <b>25+</b>
          <small>Brands launched</small>
          <b>4M+</b>
          <small>People reached</small>
        </span>
      </div>
    </div>
  );
}
