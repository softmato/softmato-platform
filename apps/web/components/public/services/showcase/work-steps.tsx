import type { PageDesign } from './design';
import { Photo } from './photo';

export interface StepData {
  title: string;
  text: string;
}

function Step({ step, i }: { step: StepData; i: number }) {
  return (
    <>
      <p aria-hidden="true" className="headline text-[15px] text-primary">
        {i + 1}
      </p>
      <h3 className="headline mt-2 text-[21px] leading-tight">{step.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        {step.text}
      </p>
    </>
  );
}

/**
 * The four steps of a service around one photo of us doing the work: the photo
 * beside the list, above it, or in the middle of a block of cards.
 */
export function WorkSteps({
  slug,
  steps,
  shape,
}: {
  slug: string;
  steps: StepData[];
  shape: PageDesign['steps'];
}) {
  const frame = 'overflow-hidden rounded-3xl bg-(--tint)';

  if (shape === 'top') {
    return (
      <>
        <div className={frame}>
          <Photo
            slug={slug}
            name="work"
            className="aspect-[4/3] w-full sm:aspect-[2/1]"
          />
        </div>
        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-border pt-6">
              <Step step={step} i={i} />
            </li>
          ))}
        </ol>
      </>
    );
  }

  if (shape === 'bento') {
    return (
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <li
          role="presentation"
          className={`${frame} sm:col-span-2 lg:col-start-2 lg:row-span-2 lg:row-start-1`}
        >
          <Photo
            slug={slug}
            name="work"
            className="aspect-[4/3] h-full w-full lg:aspect-auto"
          />
        </li>
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`rounded-3xl border border-border bg-card p-6 lg:min-h-[230px] ${i % 2 ? 'lg:col-start-4' : 'lg:col-start-1'} ${i < 2 ? 'lg:row-start-1' : 'lg:row-start-2'}`}
          >
            <Step step={step} i={i} />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div
      className={`grid gap-8 lg:gap-12 ${shape === 'right' ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'}`}
    >
      <div
        className={`${frame} self-start lg:sticky lg:top-28 ${shape === 'right' ? 'lg:order-last' : ''}`}
      >
        <Photo slug={slug} name="work" className="aspect-[3/2] w-full" />
      </div>
      <ol className="border-b border-border">
        {steps.map((step, i) => (
          <li key={step.title} className="border-t border-border py-6">
            <Step step={step} i={i} />
          </li>
        ))}
      </ol>
    </div>
  );
}
