import type { ReactNode } from 'react';

/** The marks' hand on any box: ink line, open shapes filled with the card. */
export function Art({
  vb,
  className,
  children,
}: {
  vb: string;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={vb}
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}
