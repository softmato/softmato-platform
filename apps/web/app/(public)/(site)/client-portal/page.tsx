/**
 * `/client-portal` — the client portal, shown to anyone: the real project
 * screen (`ProjectView`) over a sample project, with every control that
 * writes switched off. The preview frame shows the in-app sample shop.
 *
 * Rebuilt daily so the sample's dates stay counted from today, at the cost of
 * one render a day rather than one per visit.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutDashboard, Lock } from 'lucide-react';

import { MarkArrow } from '@/components/public/marks';
import { PageHeader } from '@/components/public/page-header';
import { ProjectView } from '@/components/portal/project-view';
import { env } from '@/lib/env';
import { PORTAL_HOST } from '@/lib/home/live-preview';
import { DEMO_PREVIEW_SLUG, demoBundle } from '@/lib/portal/demo';
import { previewUrl } from '@/lib/projects/preview';
import { breadcrumbList } from '@/lib/seo/breadcrumbs';
import { webPageNode } from '@/lib/seo/content';
import { JsonLd } from '@/lib/seo/json-ld';

export const revalidate = 86_400;

const TITLE = 'See the client portal';
const LEAD =
  'This is the page a client opens to follow their project: the site in progress, every stage, work to approve, files and messages. Below is a sample project, exactly as the portal shows it.';

export const metadata: Metadata = {
  title: TITLE,
  description: LEAD,
  alternates: { canonical: '/client-portal' },
};

export default function ClientPortalDemoPage() {
  return (
    <article>
      <JsonLd id="breadcrumbs" data={breadcrumbList([{ name: TITLE }])} />
      <JsonLd
        id="page"
        data={webPageNode({
          path: '/client-portal',
          name: TITLE,
          description: LEAD,
        })}
      />

      <PageHeader
        icon={LayoutDashboard}
        eyebrow="Client portal · demo"
        title={TITLE}
        lead={LEAD}
      />

      <div className="portal-mono mt-10 overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-float">
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 px-4 py-3 text-sm">
          <span className="inline-flex items-center gap-1.5 font-mono text-[13px]">
            <Lock
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            {PORTAL_HOST}/projects
          </span>
          <span className="ml-auto rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Sample project · buttons are off
          </span>
        </div>
        <div className="bg-neutral-50 p-3 sm:p-6">
          <ProjectView
            bundle={demoBundle()}
            previewSrc={previewUrl(DEMO_PREVIEW_SLUG, env.NEXT_PUBLIC_APP_URL)}
            demo
          />
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
        <Link
          href="/contact"
          className="link-arrow text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span>Start a project</span>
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
