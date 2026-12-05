'use client';

import { useState } from 'react';

import { cn } from '@/lib/cn';

import { KINDS, TEAS, type TeaKind } from './catalogue';
import { TeaCard } from './tea-card';

/** Every tea, with a row of chips to narrow it to one kind. */
export function ShopGrid() {
  const [kind, setKind] = useState<TeaKind | null>(null);
  const shown = kind ? TEAS.filter((t) => t.kind === kind) : TEAS;

  return (
    <>
      <div
        role="group"
        aria-label="Filter by kind"
        className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[#1b1a17]/10"
      >
        {[null, ...KINDS].map((k) => (
          <button
            key={k ?? 'all'}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className={cn(
              '-mb-px h-10 border-b-2 text-sm transition-colors',
              kind === k
                ? 'border-[var(--ht-ink)] font-medium text-[var(--ht-ink)]'
                : 'border-transparent text-[#1b1a17]/55 hover:text-[#1b1a17]',
            )}
          >
            {k ?? 'All teas'}
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((tea) => (
          <TeaCard key={tea.id} tea={tea} />
        ))}
      </div>
    </>
  );
}
