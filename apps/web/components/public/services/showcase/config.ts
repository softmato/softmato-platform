import type { FitItem } from './fit-cards';
import type { TrustTile } from './trust-tiles';
import type { WorkFilm } from './work-films';
import type { StepData } from './work-steps';

/**
 * Everything a service's chapters say, as data; how the page is shaped is in
 * `design.ts`. Plain words and no figures the founder has not given (see the
 * seed file).
 */
export interface ShowcaseConfig {
  /** Above the title: what the service covers, in a line. */
  chip: string;
  /** Short proofs under the hero buttons. */
  checks: string[];
  fit: { label: string; title: string; lead: string; items: FitItem[] };
  data: { label: string; title: string; lead: string; points: string[] };
  steps: { title: string; lead: string; items: StepData[] };
  impact: { lead: string; before: string[]; after: string[] };
  /** Films we made, for a service whose work is video. */
  work?: { title: string; lead: string; films: WorkFilm[] };
  /** The one reason beyond the three every page shares. */
  trust: TrustTile;
  plansTitle: string;
}
