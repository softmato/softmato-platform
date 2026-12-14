/**
 * `/plans` — every service as a row with its three plans, then the website and
 * app plans in detail, then what we look after once it is live. Prices appear
 * only where the founder has set them (social media); the rest are priced on
 * a written scope.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { Layers } from 'lucide-react';

import { MarkArrow } from '@/components/public/marks';
import { PageIntro } from '@/components/public/page-intro';
import { PlanCare } from '@/components/public/plans/plan-care';
import { PlanFaq } from '@/components/public/plans/plan-faq';
import { PlanGrid } from '@/components/public/plans/plan-grid';
import { ServicePlanRows } from '@/components/public/plans/service-plan-rows';
import { breadcrumbList } from '@/lib/seo/breadcrumbs';
import { webPageNode } from '@/lib/seo/content';
import { JsonLd } from '@/lib/seo/json-ld';

const TITLE = 'Plans';
const LEAD =
  'Every service has three plans. Pick the one that fits, and we quote once we have talked it through.';
const DESCRIPTION =
  'Plans for every Softmato service in Nepal: product engineering, web applications, mobile apps, payments, design, SEO, care and social media. Every project is priced on a written scope.';

export const metadata: Metadata = {
  title: 'Plans for every service',
  description: DESCRIPTION,
  alternates: { canonical: '/plans' },
};

export default function PlansPage() {
  return (
    <article>
      <JsonLd id="breadcrumbs" data={breadcrumbList([{ name: TITLE }])} />
      <JsonLd
        id="page"
        data={webPageNode({
          path: '/plans',
          name: 'Plans for every service',
          description: DESCRIPTION,
        })}
      />

      <PageIntro icon={Layers} eyebrow="Plans" title={TITLE} lead={LEAD} />
      <ServicePlanRows />

      <section
        aria-labelledby="web-and-app"
        className="mt-6 border-t border-border pt-14"
      >
        <h2
          id="web-and-app"
          className="headline text-center text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05]"
        >
          Websites and apps, in detail
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-center text-[16px] leading-relaxed text-muted-foreground">
          Every one of these covers a website, a mobile app, or both.
        </p>
        <PlanGrid />
      </section>
      <PlanCare />
      <PlanFaq />

      <div className="mt-16 flex flex-wrap justify-center gap-x-8 gap-y-4">
        <Link
          href="/contact"
          className="link-arrow text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span>Not sure which one? Tell us what it has to do</span>
          <MarkArrow className="size-5" />
        </Link>
        <Link
          href="/how-we-work"
          className="link-arrow text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span>How we handle your project</span>
          <MarkArrow className="size-5" />
        </Link>
      </div>
    </article>
  );
}
