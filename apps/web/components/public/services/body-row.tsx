import type { ReactNode } from 'react';

import { Markdown } from '@/components/public/markdown';

import { listItems, splitLead } from './body-list';
import { ArrowRight, Cross, Tick } from './showcase/glyphs';

type Kind = 'problem' | 'handle' | 'get' | 'fit' | 'plain';

function kindOf(title: string): Kind {
  const t = title.toLowerCase();
  if (/problem/.test(t)) return 'problem';
  if (/handle|how we/.test(t)) return 'handle';
  if (/what you get|you get/.test(t)) return 'get';
  if (/fit/.test(t)) return 'fit';
  return 'plain';
}

/** A small round mark that leads a list line. */
function Bullet({
  tone,
  children,
}: {
  tone: 'quiet' | 'solid' | 'soft';
  children: ReactNode;
}) {
  const tones = {
    quiet: 'bg-muted text-muted-foreground',
    solid: 'bg-primary text-primary-foreground',
    soft: 'bg-primary/10 text-primary',
  } as const;
  return (
    <span
      className={`mt-0.5 flex size-6 flex-none items-center justify-center rounded-full ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function Lines({
  items,
  tone,
  icon,
  className = 'space-y-3.5',
}: {
  items: string[];
  tone: 'quiet' | 'solid' | 'soft';
  icon: ReactNode;
  className?: string;
}) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3.5 text-[16px] leading-snug"
        >
          <Bullet tone={tone}>{icon}</Bullet>
          <span>{item.replace(/\*\*/g, '')}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * One `##` section of a service body as a numbered row: the number and title
 * on the left, and on the right a list set the way its kind reads best —
 * problems with crosses, what we do as four points, what you get with
 * ticks, who it fits with arrows. Any other section stays plain prose.
 */
export function BodyRow({
  number,
  title,
  body,
  card = false,
}: {
  number: number;
  title: string;
  body: string;
  /** A card with the title above, in place of a row with it beside. */
  card?: boolean;
}) {
  const kind = kindOf(title);
  const items = listItems(body);
  const icon = 'size-3.5';

  let content: ReactNode;
  if (!items.length || kind === 'plain') {
    content = <Markdown>{body}</Markdown>;
  } else if (kind === 'handle') {
    content = (
      <ul
        className={`grid gap-x-10 gap-y-8 sm:grid-cols-2 ${card ? 'lg:grid-cols-4 lg:gap-x-8' : ''}`}
      >
        {items.map((item) => {
          const { lead, rest } = splitLead(item);
          return (
            <li key={item} className="border-t border-border pt-5">
              {lead ? (
                <p className="text-[16px] font-semibold">{lead}</p>
              ) : null}
              <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground">
                {rest}
              </p>
            </li>
          );
        })}
      </ul>
    );
  } else if (kind === 'problem') {
    content = (
      <Lines
        items={items}
        tone="quiet"
        icon={<Cross className={icon} />}
        {...(card
          ? { className: 'grid gap-x-10 gap-y-3.5 md:grid-cols-2' }
          : {})}
      />
    );
  } else if (kind === 'get') {
    content = (
      <Lines items={items} tone="solid" icon={<Tick className={icon} />} />
    );
  } else {
    content = (
      <Lines items={items} tone="soft" icon={<ArrowRight className={icon} />} />
    );
  }

  return (
    <div
      className={
        card
          ? `space-y-7 rounded-3xl border border-border bg-card p-7 sm:p-9 ${kind === 'problem' || kind === 'handle' ? 'md:col-span-2' : ''}`
          : 'grid gap-5 border-t border-border py-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10'
      }
    >
      <div>
        <p className="font-mono text-[12px] text-primary">
          {String(number).padStart(2, '0')}
        </p>
        <h2 className="headline mt-2 text-[24px] leading-snug">{title}</h2>
      </div>
      <div>{content}</div>
    </div>
  );
}
