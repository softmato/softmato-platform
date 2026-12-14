import type { ServicePlans } from '@/lib/plans/service-plan-types';

import { PlanBoxes } from './plan-box';

/**
 * A three-tier plan table for any service page. Give it a service's plans and
 * it draws itself, so another service's table is data, not a new layout.
 */
export function PlanTable({ plans }: { plans: ServicePlans }) {
  return (
    <div>
      <PlanBoxes tiers={plans.tiers} />
      <p className="mt-5 text-center text-[13.5px] text-muted-foreground">
        {plans.note}
      </p>
    </div>
  );
}
