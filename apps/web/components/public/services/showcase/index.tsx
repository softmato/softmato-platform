import type { ReactNode } from 'react';

import type { HeroExtras } from '../service-hero';
import { buildShowcase } from './build-showcase';
import type { ShowcaseConfig } from './config';
import { maintenanceHosting } from './content/maintenance-hosting';
import { mobileApps } from './content/mobile-apps';
import { paymentIntegration } from './content/payment-integration';
import { productEngineering } from './content/product-engineering';
import { seo } from './content/seo';
import { socialMediaMarketing } from './content/social-media-marketing';
import { uiUxDesign } from './content/ui-ux-design';
import { webApplications } from './content/web-applications';
import type { PageDesign, ShowcaseSlug } from './design';

export interface Showcase {
  design: PageDesign;
  /** After the service's own sections, before its questions. */
  beforeFaq: ReactNode;
  /** After the questions: the plan table. */
  afterFaq?: ReactNode;
  /** What the hero adds: a line above, proofs, its photo, where "See plans" goes. */
  hero?: HeroExtras;
}

/** Each service's copy. Its pictures are in `public/services/{photos,art}/`. */
const CONTENT: Record<ShowcaseSlug, ShowcaseConfig> = {
  'product-engineering': productEngineering,
  'web-applications': webApplications,
  'mobile-apps': mobileApps,
  'payment-integration': paymentIntegration,
  'ui-ux-design': uiUxDesign,
  seo,
  'maintenance-hosting': maintenanceHosting,
  'social-media-marketing': socialMediaMarketing,
};

/** A service's extra chapters, by slug. A service with none is just its body. */
export function getShowcase(slug: string): Showcase | null {
  return Object.hasOwn(CONTENT, slug)
    ? buildShowcase(slug as ShowcaseSlug, CONTENT[slug as ShowcaseSlug])
    : null;
}
