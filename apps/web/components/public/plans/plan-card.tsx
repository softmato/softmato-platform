import { Globe, Layers, Smartphone } from 'lucide-react';

import type { Tier } from '@/lib/plans/tiers';

import type { PlanLevel } from './plan-art';
import { PlanFeatures } from './plan-features';
import { PlanShell } from './plan-shell';

/** A website-and-app plan: the shared card, with its lines grouped by which. */
export function PlanCard({
  tier,
  level,
  previous,
}: {
  tier: Tier;
  level: PlanLevel;
  previous?: string | undefined;
}) {
  return (
    <PlanShell
      id={`plan-${tier.id}`}
      level={level}
      name={tier.name}
      tagline={tier.tagline}
      previous={previous}
    >
      <div className="space-y-7">
        <PlanFeatures icon={Globe} label="Website" items={tier.web} />
        <PlanFeatures icon={Smartphone} label="App" items={tier.app} />
        {tier.both ? (
          <PlanFeatures
            icon={Layers}
            label="Website and app"
            items={tier.both}
          />
        ) : null}
      </div>
    </PlanShell>
  );
}
