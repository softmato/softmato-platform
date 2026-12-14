# Performance and SEO pass — 2026-12

Branch `claude/perf-seo-626d7e`. Scope: the public site (home, `/plans`,
`/services`, a blog post, and the shared shell). Visual and copy changes were
out of scope (a parallel review covers them). Payment and ledger code was not
touched. Nothing added here writes to ISR or adds server work. Every public
page is still fully static.

## How it was measured

- `next build` + `next start -p 3100` in this worktree, against the dev
  database from `.env.local`. That means `APP_ENV=local`, so pages carry
  `noindex` and JSON-LD is switched off. Lighthouse's SEO score is
  meaningless here (it fails `is-crawlable` by design), so the SEO findings
  come from the prerendered HTML and the code.
- Lighthouse 13 in headless Chrome on the real GPU (`--use-angle=d3d11`),
  using the default mobile preset (Moto G Power, 4× CPU, slow 4G) and the
  desktop preset. Each figure is the median of 3 runs per page.
- JS weight: every `/_next/static` script the prerendered HTML references,
  summed and gzipped.
- Scroll jank: the CDP wheel harness from memory "Scroll performance
  measurement" (wheel deltaY 100 every 60 ms, a rAF log, and frames bucketed
  by the section at the viewport centre). 1440×900, AMD Radeon via D3D11.
- Attribution: CDP CPU profiles of the home page, both on load at 4× throttle
  and while wheeling through one chapter. Frames were mapped back to source
  lines through temporary browser source maps, which were not committed.
- **Caveat.** An Expo/EAS export from another project, and the parallel
  session's tools, saturated the CPU for part of the afternoon. The baseline
  ran on a quiet machine. Every "after" number was taken only once the load
  had stayed under 30% for 16 s. Load-time CPU profiles taken while the
  machine was busy varied wildly, and none of the conclusions below rest on
  those.

## Results

### Lighthouse (median of 3)

| Preset  | Page         | Score   | LCP          | TBT             | CLS           | JS (KB, transfer) | Total (KB)  |
| ------- | ------------ | ------- | ------------ | --------------- | ------------- | ----------------- | ----------- |
| mobile  | /            | 31 → 45 | 10.9 → 8.2 s | 12692 → 2276 ms | 0.000 → 0.000 | 438 → 328         | 3236 → 2318 |
| mobile  | /plans       | 78 → 97 | 1.6 → 1.5 s  | 895 → 168 ms    | 0.000 → 0.000 | 446 → 320         | 1658 → 533  |
| mobile  | /services    | 71 → 91 | 1.6 → 1.5 s  | 1647 → 350 ms   | 0.000 → 0.000 | 442 → 316         | 1662 → 537  |
| mobile  | /blog/<post> | 72 → 98 | 1.4 → 1.4 s  | 1685 → 146 ms   | 0.000 → 0.000 | 446 → 320         | 1649 → 524  |
| desktop | /            | 53 → 93 | 2.0 → 1.5 s  | 1571 → 140 ms   | 0.000 → 0.000 | 469 → 344         | 3229 → 1975 |
| desktop | /plans       | 98 → 99 | 0.5 → 0.9 s* | 29 → 8 ms       | 0.000 → 0.000 | 469 → 344         | 1832 → 586  |
| desktop | /services    | 94 → 99 | 1.1 → 0.9 s  | 164 → 0 ms      | 0.004 → 0.000 | 473 → 347         | 1868 → 623  |
| desktop | /blog/<post> | 97 → 99 | 1.0 → 0.9 s  | 0 → 0 ms        | 0.000 → 0.000 | 478 → 352         | 1834 → 588  |

The "after" column was measured with fixes 1, 2 and 5–7 below. Fixes 3 and
4 (scroll-time work) landed afterwards and are measured by the scroll table.
They do not run during page load, so they should not move these load
numbers much.

\* Noise. Single desktop `/plans` runs range from 0.45 to 1.0 s on both
builds; the first saved runs were 1.01 s before and 0.89 s after.

The first mobile home run of the baseline hit a Chrome error page, so that
row's baseline is from two runs. A clean single re-run measured score 39,
LCP 10.1 s and TBT 6.6 s. Either way, the home page is the one page still in
the red on mobile (see open items 1 and 2).

### First-load JS per route (gzipped, from the build)

| Route          | Before | After  |
| -------------- | ------ | ------ |
| /              | 471 KB | 345 KB |
| /plans         | 420 KB | 294 KB |
| /services      | 420 KB | 294 KB |
| /blog/<post>   | 427 KB | 301 KB |
| /about         | 422 KB | 296 KB |
| /client-portal | 429 KB | 304 KB |

### Scroll jank on the home page (frames over 25 ms; two runs each)

| Section                      | Before        | After       |
| ---------------------------- | ------------- | ----------- |
| Hero                         | 14 / 15       | 3 / 7       |
| What we do (services sphere) | 20 / 18       | 9 / 13      |
| We build it… (work showcase) | 21 / 20       | 7 / 6       |
| Client portal (laptop)       | 42 / 53       | 17 / 18     |
| Payments (bento)             | 68 / 81       | 32 / 25     |
| Steps                        | 15 / 23       | 1 / 0       |
| Place, posts, wall, footer   | 12 / 1        | 1 / 1       |
| **Total**                    | **192 / 211** | **70 / 70** |

The payments chapter's median frame went from 33 ms (30 fps) to 16.7 ms.
Before the `useScrolled` fix, one wheel pass through it logged a train of thirty-odd
100–290 ms long tasks. After it there was one long task in the whole page.
With only the bundle and image fixes, the total had been 121 / 107: the
`useScrolled` and `ElectricBorder` fixes account for the rest.

All five canvases were present in every run (see memory "Light-forms never
mounted"). No WebGL scene and no part of the hero entrance was changed.

## Findings, ranked by impact

### Fixed on this branch

1. **three.js shipped on every page (~150 KB gzipped, parsed on load).**
   `components/public/footer-horizon.tsx` imported `EmeraldHorizon`
   statically. The scene already mounted only on approach, but its code was
   in every page's first-load bundle. It is now `next/dynamic` with
   `ssr: false`, so the chunk is fetched at the same moment the scene mounts.
   This was the biggest single cut to first-load JS (−126 KB gzipped on every
   route) and most of the TBT drop on the content pages.
2. **Every page downloaded ~1 MB of the home page's images.** Two causes,
   one mechanism. React preloads any non-lazy `<img>` in `<head>`, and the
   header's prefetch of `/` carries those preload hints to whatever page the
   reader is on.
   - The payments diagrams drew the 1031×822, 792 KB master `mark.png` at
     56–72 px. A new unpadded 192 px `mark-inline.png` (47 KB) comes from
     `pnpm brand:build`; under `object-contain` it is the same picture.
     Both images are now `loading="lazy"`.
   - `CmsImage`'s plain-`<img>` fallback (used for site-relative images such
     as the Kathmandu photo, 225 KB) was eager. It is now lazy, matching its
     `next/image` branch.
     `/plans` total transfer went from 1.66 MB to 0.53 MB.
3. **`useScrolled` forced a layout every scroll frame.** The header's hook
   read `window.scrollY` in a rAF on every scroll event. Wherever other code
   writes styles in the same frame (Lenis, GSAP, the payments bento), that
   read forces a synchronous layout: 1.35 s of self time for one wheel pass
   through the payments chapter. It is now an IntersectionObserver on a 1px
   sentinel, with the same threshold and no per-frame work.
4. **`ElectricBorder` called `getComputedStyle` every frame.** That forces a
   style recalc at 60 fps while the work showcase is on screen. The colour is
   now read on resize and when the loop starts. Nothing changes the colour at
   runtime: `.dark` is a static class.
5. **`/blog` declared the home page as its canonical URL** (SEO, high). The
   root layout set `alternates.canonical: '/'` and `openGraph.url: '/'`,
   which every page without its own inherits. `/blog` has no CMS row, so it
   fell back to `{ title: 'Blog' }` and told Google it was a duplicate of `/`.
   Both defaults are removed from the root layout, and `/blog` now declares
   `/blog` whether or not a row exists.
6. **The BlogPosting author had no name on the page** (SEO, medium).
   `author` and `publisher` were bare `@id` references to the Organization,
   which is only emitted on the home page. Google's Article check reads
   `author.name` from the post's own page. They now carry `@type`, `name` and
   `url` alongside the `@id`. A post with no cover falls back to the social
   card for `image`. The other content builders keep their bare references on
   purpose. Covered in `tests/seo.test.ts`.
7. **`/developers` was missing from the sitemap.** It is linked from every
   footer and indexable, and the sitemap's own rule is not to omit linked
   pages. Added at priority 0.4.

### Checked and already right

- Per-page titles and descriptions, an absolute canonical on every public
  page (apart from the `/blog` bug above), and an `og:image` / `twitter:image`
  everywhere (the generated card unless the CMS row has its own).
- `robots.txt` and `sitemap.xml` both go empty or disallow-all off
  production. The sitemap lists only published rows and only legal pages with
  no `[confirm: …]` markers.
- JSON-LD: Organization + WebSite on home only, BreadcrumbList on every
  inner page, plus BlogPosting, Service, SoftwareApplication, ContactPage,
  CollectionPage and WebPage as appropriate. It is all gated to production,
  `<` is escaped, and there is no invented rating, price or review (and a
  test enforces that).
- Preview hosts: `proxy.ts` sends `X-Robots-Tag: noindex, nofollow` on
  `<slug>.softmato.com`, and the preview layout sets `robots: noindex`. An
  unbuilt preview slug 404s. The portal layout is `noindex, nofollow` and its
  paths are disallowed in robots.txt.
- Fonts: three `next/font` families, self-hosted, four preloaded woff2 files.
  Every public page is static (`○`/`●` in the route table). Only the
  Himalayan Tea preview revalidates (60 s, low traffic).
- CLS is 0 on every page measured.

### Open, not fixed: proposals

1. **Home LCP on mobile is 8 s, set by the hero entrance itself.** The
   hero's letters are `opacity: 0` under `data-hero-pending` until hydration
   and `heroStart()` run. Lighthouse does not count an invisible element as
   painted, so LCP is "when JS reveals the hero". This is the
   founder-approved entrance (memories "Hero entrance gating" and "Hero
   entrance performance"), so I did not touch it. Options, cheapest first:
   - Paint the tagline/lede (not the letters) without the pending gate, so
     the LCP candidate is real text at first paint.
   - Start the reveal at hydration instead of after `fonts.ready` on slow
     devices.

   Either changes how the entrance looks, so it is the founder's call.

2. **The services sphere starts on page load.** `ServicesSphere` mounts
   `InfiniteMenu` within 900 px of the viewport, which on a phone is page
   load. Its start-up (texture atlas build and uploads, clip set-up)
   measured about 2 s of main thread at 4× CPU in the load profiles where it
   appeared. The 900 px margin is deliberate, to keep that stall out of the
   scroll, so the fix is to make the start-up cheaper rather than later:
   build the atlas incrementally, or defer mounting to `requestIdleCallback`
   after load. Needs a quiet machine to profile properly.
3. **The payments chapter is still the jankiest** (25–32 janky frames, now at
   a 60 fps median). What is left is mostly paint and compositing:
   MagicBento's per-frame pointer/scroll work (spotlight, tilt, border glow
   across the bento) and its gradients. Worth an A/B
   with `enableSpotlight`/`enableTilt` off. That is a visual decision, so it
   is a proposal.
4. **The chat widget's panel is in every page's first-load JS.**
   `ChatWidget` statically imports the conversation UI, markdown renderer,
   cards and ThoughtLine just to show a launcher. Splitting the panel behind
   `next/dynamic` on first open would cut a further chunk from every page.
   It touches a component the other review may be changing, so it is left
   for after that lands.
5. **Heading structure, minor.** `/client-portal` has two `<h1>`s (the
   embedded portal demo's `ProjectHero` renders one). The home page jumps
   h2 → h4/h5 inside the showcase mock sites in the laptop. Those mock sites
   would be better `aria-hidden` (they are decoration), which also takes
   their headings out of the outline. Both are markup changes in components
   the layout review owns.
6. **Legal pages have no meta description.** They fall back to the site
   description. Each policy's `metaDescription` can be filled in the admin.
   That is copy, so it is the founder's.
7. **The site serves the whole public surface on `developer.softmato.com`
   too** (only `/` is rewritten). Canonicals point every page at the apex, so
   this is harmless today. A host-level redirect for non-`/developers` paths
   on that host would remove the duplicate entirely.
8. **The home page's HTML is 268 KB**, largely the four mock sites inside the
   laptop and the bento. Server-rendering them is a choice, not a bug, but it
   is the main reason home hydration is heavy.

## Reproducing

The harness scripts are not committed (they need a local Chrome and a
running server). The method is in memory "Scroll performance measurement";
the Lighthouse runner was a 60-line `lighthouse` + `chrome-launcher` script
taking the median of 3 runs per page and preset.
