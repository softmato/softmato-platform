import Link from 'next/link';

import { SERVICE_PLANS } from '@/lib/plans/service-plans';
import { listPublishedServices } from '@/lib/cms/public-queries';

import { MarkArrow } from '../marks';
import { ServiceArt } from '../services/service-art';
import { PlanBoxes } from '../services/showcase/plan-box';

/**
 * One block per service: its name, its mark and a line about it, then its
 * three plans at full width. Same order as the services page. The plans come
 * from the same data as each service's own page, so the two cannot disagree.
 */
export async function ServicePlanRows() {
  const services = (await listPublishedServices()).filter(
    (service) => SERVICE_PLANS[service.slug],
  );

  return (
    <div className="mt-14">
      <nav
        aria-label="Jump to a service"
        className="flex flex-wrap justify-center gap-2"
      >
        {services.map((service) => (
          <a
            key={service.slug}
            href={`#plans-${service.slug}`}
            className="rounded-full border border-border bg-card px-4 py-2 text-[14px] font-medium text-foreground/80 transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {service.title}
          </a>
        ))}
      </nav>

      <div className="mt-10">
        {services.map((service) => {
          const plans = SERVICE_PLANS[service.slug]!;
          return (
            <section
              key={service.slug}
              id={`plans-${service.slug}`}
              aria-labelledby={`plans-${service.slug}-title`}
              className="scroll-mt-28 border-t border-border py-16"
            >
              <div className="mb-10 flex flex-col items-start">
                <ServiceArt
                  slug={service.slug}
                  className="size-14 text-foreground"
                />
                <h2
                  id={`plans-${service.slug}-title`}
                  className="headline mt-5 text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.05]"
                >
                  {service.title}
                </h2>
                {service.summary ? (
                  <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-muted-foreground">
                    {service.summary}
                  </p>
                ) : null}
                <Link
                  href={`/services/${service.slug}`}
                  className="link-arrow mt-5 text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <span>About this service</span>
                  <MarkArrow className="size-5" />
                </Link>
              </div>

              <PlanBoxes tiers={plans.tiers} service={service.title} />
              <p className="mt-5 text-center text-[13.5px] text-muted-foreground">
                {plans.note}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
