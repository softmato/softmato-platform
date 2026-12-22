'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck2,
  Check,
  Clock3,
  Send,
} from 'lucide-react';

import { ContactCard } from './chat-contact-card';
import type { ChatCard } from './use-chat';

/**
 * Cards drawn from tool results, so lists and confirmations read as data
 * rather than a paragraph of bullet points.
 */

type Send = (text: string) => void;

export function ChatCardView({
  card,
  onSend,
  disabled,
  last,
}: {
  card: ChatCard;
  onSend: Send;
  disabled: boolean;
  /** Is this the latest answer? */
  last: boolean;
}) {
  const data = card.data ?? {};
  switch (card.tool) {
    case 'get_available_slots':
    case 'book_discovery_call':
      if (card.ok && card.tool === 'book_discovery_call') {
        return <ConfirmCard kind="booking" data={data} />;
      }
      return (
        <SlotsCard
          slots={asArray<Slot>(data.slots)}
          onSend={onSend}
          disabled={disabled}
        />
      );
    case 'get_plans':
      return (
        <PlansCard
          plans={asArray<Plan>(data.plans)}
          onSend={onSend}
          disabled={disabled}
        />
      );
    case 'list_services':
      return <LinkList title="Services" items={asArray<Item>(data.services)} />;
    case 'list_products':
      return (
        <LinkList title="Our products" items={asArray<Item>(data.products)} />
      );
    case 'ask_contact_details':
      // Once the chat has moved on, the form has been sent or passed over.
      return last ? (
        <ContactCard data={data} onSend={onSend} disabled={disabled} />
      ) : null;
    case 'request_quote':
      return <ConfirmCard kind="quote" data={data} />;
    case 'message_team':
      return <ConfirmCard kind="message" data={data} />;
    default:
      return null;
  }
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const shell =
  'overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(6,20,15,0.04)]';

/* ----------------------------------------------------------------------- */
/* Slots                                                                    */
/* ----------------------------------------------------------------------- */

interface Slot {
  date: string;
  time: string;
  label: string;
}

/** `Mon 22 Mangsir 2083 (8 Dec 2026), 10:00 am` → day and time parts. */
function splitLabel(label: string): { day: string; time: string } {
  const at = label.lastIndexOf(', ');
  return at === -1
    ? { day: label, time: '' }
    : { day: label.slice(0, at), time: label.slice(at + 2) };
}

function SlotsCard({
  slots,
  onSend,
  disabled,
}: {
  slots: Slot[];
  onSend: Send;
  disabled: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  if (slots.length === 0) return null;

  const days = new Map<string, Slot[]>();
  for (const slot of slots) {
    const { day } = splitLabel(slot.label);
    days.set(day, [...(days.get(day) ?? []), slot]);
  }

  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <Clock3 className="size-4 text-primary" aria-hidden />
          15-minute call with the founders
        </div>
        <span className="text-[11px] text-muted-foreground">Nepal time</span>
      </div>
      <div className="space-y-3.5 px-4 py-3.5">
        {[...days.entries()].map(([day, daySlots]) => (
          <div key={day}>
            <p className="mb-2 text-[12px] font-medium text-muted-foreground">
              {day.replace(/\s\d{4}\s\(/, ' (')}
            </p>
            <div className="flex flex-wrap gap-2">
              {daySlots.map((slot) => {
                const key = `${slot.date} ${slot.time}`;
                const chosen = picked === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled || picked !== null}
                    onClick={() => {
                      setPicked(key);
                      onSend(`I'd like the call on ${slot.label}.`);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium tabular-nums transition-colors disabled:cursor-default ${
                      chosen
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground enabled:hover:border-primary enabled:hover:text-primary disabled:opacity-50'
                    }`}
                  >
                    {splitLabel(slot.label).time || slot.time}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Plans                                                                    */
/* ----------------------------------------------------------------------- */

interface Plan {
  id: string;
  name: string;
  tagline: string;
  website: string[];
  app: string[];
}

function PlansCard({
  plans,
  onSend,
  disabled,
}: {
  plans: Plan[];
  onSend: Send;
  disabled: boolean;
}) {
  if (plans.length === 0) return null;
  return (
    <div>
      <div
        data-lenis-prevent
        className="-mr-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pr-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {plans.map((plan, i) => (
          <div
            key={plan.id}
            className={`${shell} flex w-[85%] shrink-0 snap-start flex-col px-4 py-3.5`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-foreground">
                  {plan.name}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                  {plan.tagline}
                </p>
              </div>
              {i > 0 ? (
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  + {plans[i - 1]?.name}
                </span>
              ) : null}
            </div>
            <ul className="mt-2.5 flex-1 space-y-1">
              {plan.website.slice(0, 3).map((line) => (
                <li
                  key={line}
                  className="flex gap-2 text-[12.5px] leading-snug text-foreground/85"
                >
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-primary"
                    aria-hidden
                  />
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onSend(`I think the ${plan.name} plan fits me. What's next?`)
                }
                className="rounded-full bg-foreground px-3 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-40"
              >
                This fits me
              </button>
              <Link
                href="/plans"
                className="rounded-full px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
              >
                Full details
              </Link>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 px-1 text-[11.5px] text-muted-foreground">
        Swipe to compare. No fixed prices. The founders quote once they
        understand your project.
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Services and products                                                    */
/* ----------------------------------------------------------------------- */

interface Item {
  title: string;
  url: string;
  summary: string;
  status?: string;
}

function LinkList({ title, items }: { title: string; items: Item[] }) {
  if (items.length === 0) return null;
  return (
    <div className={shell}>
      <p className="border-b border-border px-4 py-2.5 text-[12px] font-medium text-muted-foreground">
        {title}
      </p>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={`${item.title}${item.url}`}>
            <Link
              href={item.url}
              className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface"
            >
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[13.5px] font-medium text-foreground">
                  {item.title}
                  {item.status && item.status !== 'Live' ? (
                    <span className="rounded-full bg-surface-strong px-2 py-px text-[10.5px] font-medium text-muted-foreground">
                      {item.status}
                    </span>
                  ) : null}
                </p>
                {item.summary ? (
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
                    {item.summary}
                  </p>
                ) : null}
              </div>
              <ArrowUpRight
                className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Confirmations                                                            */
/* ----------------------------------------------------------------------- */

function ConfirmCard({
  kind,
  data,
}: {
  kind: 'booking' | 'quote' | 'message';
  data: Record<string, unknown>;
}) {
  const title =
    kind === 'booking'
      ? 'Call booked'
      : kind === 'quote'
        ? 'Project sent to the founders'
        : 'Message sent';
  const Icon = kind === 'booking' ? CalendarCheck2 : Send;

  const rows: Array<[string, string]> = [];
  if (kind === 'booking' && data.when) rows.push(['When', String(data.when)]);
  if (kind === 'quote' && data.projectType)
    rows.push(['Project', String(data.projectType)]);
  if (data.name) rows.push(['Name', String(data.name)]);
  if (data.phone) rows.push(['Phone', String(data.phone)]);
  if (data.email) rows.push(['Email', String(data.email)]);
  if (data.reference) rows.push(['Reference', String(data.reference)]);

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/25 bg-primary/[0.04]">
      <div className="flex items-center gap-2.5 px-4 pt-3.5">
        <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
          <Icon className="size-3.5" aria-hidden />
        </span>
        <p className="text-[14px] font-semibold text-foreground">{title}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 px-4 py-3 text-[12.5px]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
