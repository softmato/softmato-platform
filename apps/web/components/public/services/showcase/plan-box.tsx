import type { PlanLevel } from '@/components/public/plans/plan-art';
import { PlanLines } from '@/components/public/plans/plan-features';
import { PlanShell } from '@/components/public/plans/plan-shell';
import type { PlanTier } from '@/lib/plans/service-plan-types';

/** A service's three plans side by side, on the same card as `/plans`. */
export function PlanBoxes({
  tiers,
  service,
}: {
  tiers: PlanTier[];
  service?: string;
}) {
  return (
    <div className="grid gap-5 lg:-mx-4 lg:grid-cols-3 xl:-mx-20">
      {tiers.map((tier, index) => (
        <PlanShell
          key={tier.name}
          level={(index + 1) as PlanLevel}
          name={tier.name}
          tagline={tier.tagline}
          price={tier.price}
          previous={tiers[index - 1]?.name}
          service={service}
        >
          {index === 0 ? (
            <p className="mb-4 text-[15px] font-semibold text-foreground">
              What you get:
            </p>
          ) : null}
          <PlanLines items={tier.features} />
        </PlanShell>
      ))}
    </div>
  );
}
