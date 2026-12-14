import {
  mobileAppPlans,
  productEngineeringPlans,
  webApplicationPlans,
} from './build-plans';
import {
  maintenancePlans,
  paymentPlans,
  seoPlans,
  uiUxPlans,
} from './other-plans';
import type { ServicePlans } from './service-plan-types';
import { socialMediaPlans } from './social-media-plans';

export type { PlanTier, ServicePlans } from './service-plan-types';

/**
 * Every service's plans, by slug. One source for the table on each service
 * page and the rows on `/plans`, so the two cannot disagree.
 */
export const SERVICE_PLANS: Record<string, ServicePlans> = {
  'product-engineering': productEngineeringPlans,
  'web-applications': webApplicationPlans,
  'mobile-apps': mobileAppPlans,
  'payment-integration': paymentPlans,
  'ui-ux-design': uiUxPlans,
  seo: seoPlans,
  'maintenance-hosting': maintenancePlans,
  'social-media-marketing': socialMediaPlans,
};
