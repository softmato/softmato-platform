/**
 * One plan of a service. The name says what the plan is or how far it goes, and
 * the tagline finishes the thought, so the three read as a ladder without the
 * feature lists. Each plan includes everything in the one before it, so
 * `features` only names what it adds.
 */
export interface PlanTier {
  name: string;
  /** Rupees a month, from. Left out where the founder has not set a figure. */
  price?: number;
  /** Who it is for: one sentence starting with "For". */
  tagline: string;
  features: string[];
}

/** A service's plans and the line under them. */
export interface ServicePlans {
  tiers: PlanTier[];
  note: string;
}
