import { Fragment, type ReactNode } from 'react';

import { SERVICE_PLANS } from '@/lib/plans/service-plans';

import { BeforeAfter } from './before-after';
import type { ShowcaseConfig } from './config';
import {
  DESIGN,
  type Chapter,
  type PageDesign,
  type ShowcaseSlug,
} from './design';
import { FitCards } from './fit-cards';
import type { Showcase } from './index';
import { PlanTable } from './plan-table';
import { PointList } from './point-list';
import { ShowcaseSection } from './section';
import { TrustTiles } from './trust-tiles';
import { WorkFilms } from './work-films';
import { WorkSteps } from './work-steps';

/** A service's chapters and hero, from its copy and its page design. */
export function buildShowcase(slug: ShowcaseSlug, c: ShowcaseConfig): Showcase {
  const design: PageDesign = DESIGN[slug];
  const plans = SERVICE_PLANS[slug];

  const chapters: Record<Chapter, ReactNode> = {
    fit: (
      <ShowcaseSection
        id="fit"
        label={c.fit.label}
        title={c.fit.title}
        lead={c.fit.lead}
      >
        <FitCards slug={slug} items={c.fit.items} shape={design.fit} />
      </ShowcaseSection>
    ),
    points: (
      <ShowcaseSection
        id="numbers"
        tinted
        label={c.data.label}
        title={c.data.title}
        lead={c.data.lead}
      >
        <PointList points={c.data.points} />
      </ShowcaseSection>
    ),
    steps: (
      <ShowcaseSection
        id="how-we-work"
        label="How we work"
        title={c.steps.title}
        lead={c.steps.lead}
      >
        <WorkSteps slug={slug} steps={c.steps.items} shape={design.steps} />
      </ShowcaseSection>
    ),
    impact: (
      <ShowcaseSection
        id="impact"
        label="The difference"
        title="What changes once we run it"
        lead={c.impact.lead}
      >
        <BeforeAfter
          slug={slug}
          before={c.impact.before}
          after={c.impact.after}
          shape={design.impact}
        />
      </ShowcaseSection>
    ),
    trust: (
      <ShowcaseSection
        id="trust"
        label="Why us"
        title="Why you can rely on us"
        lead="Four things you can check for yourself."
      >
        <TrustTiles own={c.trust} />
      </ShowcaseSection>
    ),
    work: c.work ? (
      <ShowcaseSection
        id="work"
        label="Our work"
        title={c.work.title}
        lead={c.work.lead}
      >
        <WorkFilms films={c.work.films} />
      </ShowcaseSection>
    ) : null,
  };

  return {
    design,
    hero: {
      chip: c.chip,
      checks: c.checks,
      shape: design.hero,
      plansHref: '#plans',
    },
    beforeFaq: design.order.map((key) => (
      <Fragment key={key}>{chapters[key]}</Fragment>
    )),
    afterFaq: plans ? (
      <ShowcaseSection id="plans" label="Plans" title={c.plansTitle} wide>
        <PlanTable plans={plans} />
      </ShowcaseSection>
    ) : undefined,
  };
}
