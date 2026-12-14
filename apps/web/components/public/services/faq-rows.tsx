import { qaPairs } from './body-list';

/** Questions: the heading and a line to write to, with numbered answers beside. */
export function FaqRows({ body }: { body: string }) {
  const pairs = qaPairs(body);

  return (
    <section className="mt-24 grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-primary">
          <span aria-hidden="true" className="h-px w-6 bg-primary" />
          Questions
        </p>
        <h2 className="headline mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1.02]">
          Common questions
        </h2>
        <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-muted-foreground">
          Something else on your mind? Write to{' '}
          <a
            href="mailto:support@softmato.com"
            className="text-primary underline underline-offset-4"
          >
            support@softmato.com
          </a>{' '}
          and we usually reply within a working day.
        </p>
      </div>

      <dl className="border-b border-border">
        {pairs.map(({ q, a }, i) => (
          <div
            key={q}
            className="grid gap-4 border-t border-border py-7 sm:grid-cols-[3rem_1fr]"
          >
            <p className="font-mono text-[12px] text-primary">
              Q.{String(i + 1).padStart(2, '0')}
            </p>
            <div>
              <dt className="text-[17px] font-semibold">{q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {a}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
