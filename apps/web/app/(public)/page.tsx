import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getPage } from '@/lib/cms/public-queries';
import { SITE_TITLE, siteUrl } from '@/lib/seo/site';
import { metadataFor } from '@/lib/cms/metadata';
import { JsonLd } from '@/lib/seo/json-ld';
import { siteGraph } from '@/lib/seo/organization';
import { HERO_LEDE, HERO_TAGLINE } from '@/lib/home/hero-copy';
import { Hero } from '@/components/public/home/hero';
import { BusinessesSection } from '@/components/public/home/businesses-section';
import { PaymentsSection } from '@/components/public/home/payments-section';
import { PlaceSection } from '@/components/public/home/place-section';
import { PreviewSection } from '@/components/public/home/preview-section';
import { ProjectSteps } from '@/components/public/home/project-steps';
import { RecentPosts } from '@/components/public/home/recent-posts';
import { ServicesSphere } from '@/components/public/home/services-sphere';
import { Statement } from '@/components/public/home/statement';
import { TrustedSection } from '@/components/public/home/trusted-section';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('home');

  /*
   * `title: { absolute }` so the root layout's "%s · Softmato" template does
   * not run on the one page whose title already is the company name.
   */
  const base = page
    ? metadataFor(page, { path: '/' })
    : { title: SITE_TITLE, alternates: { canonical: siteUrl('/') } };

  return { ...base, title: { absolute: page?.metaTitle ?? SITE_TITLE } };
}

/**
 * The home page: the chapters under the dark hero, each a different shape, on
 * one near-white ground.
 *
 * **Every section is a different shape, and each thing is said once.** This
 * is the portfolio for a company that sells websites; a repeating card grid
 * down the page reads as one work sample shown seven times. So: a globe of
 * every service, the ask-and-answer story of how we work, the client's site
 * opening to full screen, payments as a bento, the steps of a project as a
 * stack of cards, a photograph beside a globe, a plain list of posts, and the
 * wall of our own products with one closing ask. Reorganised on 2026-12-05 at
 * the founder's request: the three-service chapter and the service cards said
 * the same things as the globe and went, the blueprint diagram gave way to
 * the steps, and the wall now says plainly that its names are our own.
 *
 * The hero's words are in `lib/home/hero-copy.ts`; the `home` page row still
 * has to exist (it carries the page's title and meta description). Every
 * section below reads its own content kind and returns null when that kind has
 * nothing published, which is why this reads as an unconditional list: the page
 * shortens on its own.
 *
 * Section copy that is not in the CMS yet lives in `lib/home/`, written to
 * become admin-editable fields the same way services, products, team and posts
 * already are.
 */
export default async function HomePage() {
  const page = await getPage('home');

  if (!page) notFound();

  return (
    <>
      {/*
        The home page is the only page that carries the Organization and
        WebSite blocks. Everything else points at them by `@id` — repeating
        them per page does not make the company more credible to a crawler, it
        just creates more copies that can disagree with each other.
      */}
      <JsonLd id="site-graph" data={await siteGraph()} />

      <Hero tagline={HERO_TAGLINE} lede={HERO_LEDE} />
      <ServicesSphere />
      <Statement />
      <PreviewSection />
      <PaymentsSection />
      <BusinessesSection />
      <ProjectSteps />
      <PlaceSection />
      <RecentPosts />
      <TrustedSection />
    </>
  );
}
