'use client';

import { useState } from 'react';
import { PhoneCall } from 'lucide-react';

import { normalisePhone, PHONE_HELP } from '@/lib/contact/phone';

/**
 * Name, phone and email in one go, with the button that confirms.
 *
 * Asking for them one message at a time took four turns and lost people on
 * the way. The answer goes back as an ordinary chat message that starts with
 * "Yes", because pressing the button is the visitor's go-ahead; the tools
 * check for that before they save anything.
 */

const BUTTON: Record<string, string> = {
  booking: 'Book this call',
  quote: 'Send to the founders',
  message: 'Send to the founders',
};

const field =
  'mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2 text-[16px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/60 sm:text-[14px]';

export function ContactCard({
  data,
  onSend,
  disabled,
}: {
  data: Record<string, unknown>;
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const [phoneError, setPhoneError] = useState(false);
  const start = (key: string) => String(data[key] ?? '');

  return (
    <form
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(6,20,15,0.04)]"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const phone = normalisePhone(String(form.get('phone')));
        setPhoneError(!phone);
        if (!phone) {
          e.currentTarget
            .querySelector<HTMLInputElement>('[name=phone]')
            ?.focus();
          return;
        }
        const name = String(form.get('name')).trim();
        const email = String(form.get('email')).trim();
        onSend(`Yes, go ahead. I'm ${name}. Phone: ${phone}. Email: ${email}`);
      }}
    >
      <div className="border-b border-border px-4 py-3">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <PhoneCall className="size-4 shrink-0 text-primary" aria-hidden />
          How can the founders reach you?
        </p>
        {data.summary ? (
          <p className="mt-1 text-[12.5px] leading-snug text-muted-foreground">
            {start('summary')}
          </p>
        ) : null}
      </div>

      <div className="space-y-3 px-4 py-3.5 text-[12.5px] font-medium text-foreground/85">
        <label className="block">
          Your name
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            defaultValue={start('name')}
            className={field}
          />
        </label>
        <label className="block">
          Phone or WhatsApp
          <input
            name="phone"
            type="tel"
            required
            maxLength={24}
            autoComplete="tel"
            placeholder="98XXXXXXXX"
            defaultValue={start('phone')}
            aria-invalid={phoneError}
            aria-describedby={phoneError ? 'mato-phone-error' : undefined}
            onChange={() => setPhoneError(false)}
            className={`${field} ${phoneError ? 'border-destructive' : ''}`}
          />
        </label>
        {phoneError ? (
          <p
            id="mato-phone-error"
            role="alert"
            className="-mt-1.5 text-[12px] font-normal leading-snug text-destructive"
          >
            {PHONE_HELP}
          </p>
        ) : null}
        <label className="block">
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            defaultValue={start('email')}
            className={field}
          />
        </label>

        <button
          type="submit"
          disabled={disabled}
          className="w-full rounded-full bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {BUTTON[start('purpose')] ?? BUTTON.message}
        </button>
        <p className="text-center text-[11px] font-normal text-muted-foreground">
          Goes to the founders, along with this chat.
        </p>
      </div>
    </form>
  );
}
