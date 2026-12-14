import { Art } from './art';

/**
 * Small marks in the service icons' hand (24 grid, one weight, the green dot
 * where there is something to point at). They stand in for stock icon sets
 * everywhere on the service pages.
 */
type P = { className?: string };

export const Cross = ({ className }: P) => (
  <Art vb="0 0 24 24" className={className}>
    <path d="M7 7l10 10M17 7L7 17" />
  </Art>
);

export const Tick = ({ className }: P) => (
  <Art vb="0 0 24 24" className={className}>
    <path strokeWidth={2.4} d="M5 12.5l4.5 4.5L19 7.5" />
  </Art>
);

export const ArrowRight = ({ className }: P) => (
  <Art vb="0 0 24 24" className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Art>
);
