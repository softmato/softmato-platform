import type { ReactNode } from 'react';

import { splitSections } from '@/lib/markdown/sections';

import { BodyRow } from './body-row';
import { FaqRows } from './faq-rows';

/**
 * A service body set as open rows: the opening paragraph large, then each `##`
 * section as a title beside its text between hairlines, with no boxes around
 * the words. A body with no headings falls back to one row of prose.
 *
 * `beforeFaq` and `afterFaq` are a service's extra chapters (`showcase/`): the
 * first sits between the body's rows and its questions, the second after the
 * questions. The questions section is pulled out so they can go around it.
 */
export function ServiceSections({
  body,
  beforeFaq,
  afterFaq,
  cards = false,
}: {
  body: string;
  beforeFaq?: ReactNode;
  afterFaq?: ReactNode;
  /** Set the sections as a two-by-two of cards in place of rows. */
  cards?: boolean;
}) {
  const { lede, sections } = splitSections(body);
  const questions = sections.find((s) => /questions/i.test(s.title));
  const rows = sections.filter((s) => !/questions/i.test(s.title));

  // The opening paragraph: first sentence in ink, the middle quiet, the last
  // in the brand green, so the turn from problem to promise is the emphasis.
  const sentences = (lede ?? '').match(/[^.!?]+[.!?]+\s*/g) ?? [lede ?? ''];
  const tone = (i: number) =>
    sentences.length < 3 || i === 0
      ? ''
      : i === sentences.length - 1
        ? 'text-primary'
        : 'text-muted-foreground';

  return (
    <section className="mt-12 sm:mt-14">
      {lede ? (
        <p className="headline max-w-[40ch] text-[clamp(1.4rem,2.5vw,2.1rem)] leading-[1.25] sm:max-w-[46ch]">
          {sentences.map((sentence, i) => (
            <span key={i} className={tone(i)}>
              {sentence}
            </span>
          ))}
        </p>
      ) : null}

      {rows.length ? (
        <div
          className={
            cards
              ? 'mt-14 grid gap-4 md:grid-cols-2'
              : 'mt-14 border-b border-border'
          }
        >
          {rows.map((section, i) => (
            <BodyRow
              key={section.title || i}
              number={i + 1}
              title={section.title}
              body={section.body}
              card={cards}
            />
          ))}
        </div>
      ) : null}

      {beforeFaq}

      {questions ? <FaqRows body={questions.body} /> : null}

      {afterFaq}
    </section>
  );
}
