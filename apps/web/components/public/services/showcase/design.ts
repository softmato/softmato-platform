/**
 * How each service page is put together. Every service has its own mix of
 * shapes, its own chapter order and its own quiet tint (picked from the
 * clothes in its photos), so no two pages read as one template.
 */
export interface PageDesign {
  /** Where the opening photo goes. */
  hero: 'panel' | 'split' | 'left' | 'wide' | 'banner';
  fit: 'cards' | 'pairs' | 'rows';
  steps: 'left' | 'right' | 'top' | 'bento';
  impact: 'pair' | 'joined' | 'middle' | 'stacked';
  /** The service's own sections as cards in place of rows. */
  bodyCards?: boolean;
  order: Chapter[];
  /** The colour behind every photo on the page. */
  tint: string;
}

export type Chapter = 'fit' | 'points' | 'steps' | 'impact' | 'trust' | 'work';

export const DESIGN = {
  'product-engineering': {
    hero: 'panel',
    fit: 'cards',
    steps: 'top',
    impact: 'pair',
    order: ['steps', 'impact', 'fit', 'points', 'trust'],
    tint: '#fbf0ea',
  },
  'web-applications': {
    hero: 'left',
    fit: 'rows',
    steps: 'right',
    impact: 'stacked',
    order: ['impact', 'fit', 'steps', 'points', 'trust'],
    tint: '#ebf3fb',
  },
  'mobile-apps': {
    hero: 'wide',
    fit: 'pairs',
    steps: 'bento',
    impact: 'middle',
    bodyCards: true,
    order: ['fit', 'steps', 'points', 'impact', 'trust'],
    tint: '#fbeef1',
  },
  'payment-integration': {
    hero: 'panel',
    fit: 'pairs',
    steps: 'left',
    impact: 'joined',
    bodyCards: true,
    order: ['impact', 'steps', 'fit', 'points', 'trust'],
    tint: '#fbf4e3',
  },
  'ui-ux-design': {
    hero: 'split',
    fit: 'cards',
    steps: 'bento',
    impact: 'stacked',
    order: ['steps', 'fit', 'impact', 'points', 'trust'],
    tint: '#f8edf0',
  },
  seo: {
    hero: 'banner',
    fit: 'rows',
    steps: 'left',
    impact: 'middle',
    order: ['fit', 'impact', 'steps', 'points', 'trust'],
    tint: '#ecf5ec',
  },
  'maintenance-hosting': {
    hero: 'banner',
    fit: 'pairs',
    steps: 'top',
    impact: 'stacked',
    bodyCards: true,
    order: ['points', 'impact', 'steps', 'fit', 'trust'],
    tint: '#e8f5f4',
  },
  'social-media-marketing': {
    hero: 'wide',
    fit: 'cards',
    steps: 'right',
    impact: 'pair',
    order: ['work', 'impact', 'steps', 'points', 'fit', 'trust'],
    tint: '#fbedeb',
  },
} satisfies Record<string, PageDesign>;

export type ShowcaseSlug = keyof typeof DESIGN;
