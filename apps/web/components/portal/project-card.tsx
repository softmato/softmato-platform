import Link from 'next/link';
import { ArrowRight, CalendarClock, ClipboardCheck, Globe } from 'lucide-react';

import { BsDate } from '@/components/ui/bs-date';
import { StageProgress } from '@/components/projects/stage-progress';
import { dayDate, relativeDue } from '@/lib/projects/dates';
import { previewHost } from '@/lib/projects/preview';
import type { ProjectSummary } from '@/lib/projects/summaries';

import { StatusPill } from './status-pill';

/**
 * One project: where it stands, and what is next.
 * Shared with the admin's client page, which passes its own `href`.
 */
export function ProjectCard({
  summary,
  href,
}: {
  summary: ProjectSummary;
  href: string;
}) {
  const {
    project,
    stagesTotal,
    stagesDone,
    currentStage,
    nextMilestone,
    awaitingReview,
  } = summary;
  const finished =
    project.status === 'completed' || project.status === 'cancelled';

  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-float focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:hover:translate-y-0"
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="headline text-[17px] leading-snug">
                {project.name}
              </h3>
              <StatusPill status={project.status} />
            </div>
            {project.summary ? (
              <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                {project.summary}
              </p>
            ) : null}
            {project.previewSlug ? (
              <p className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11.5px] font-medium text-foreground ring-1 ring-inset ring-border">
                <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate font-mono">
                  {previewHost(project.previewSlug)}
                </span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-medium text-foreground/80">
              {stagesTotal === 0
                ? finished
                  ? 'Finished'
                  : 'Plan coming soon'
                : stagesDone === stagesTotal
                  ? 'All stages done'
                  : `Now: ${currentStage}`}
            </span>
            {stagesTotal > 0 ? (
              <span className="shrink-0 font-mono tabular-nums text-muted-foreground">
                {stagesDone}/{stagesTotal}
              </span>
            ) : null}
          </div>
          <StageProgress total={stagesTotal} done={stagesDone} />
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">
              {nextMilestone ? (
                <>
                  {nextMilestone.title}
                  {nextMilestone.dueOn ? (
                    <>
                      {' · '}
                      <BsDate date={dayDate(nextMilestone.dueOn)} /> (
                      {relativeDue(nextMilestone.dueOn)})
                    </>
                  ) : null}
                </>
              ) : project.dueOn ? (
                <>
                  Due <BsDate date={dayDate(project.dueOn)} />
                </>
              ) : (
                'No dates set yet'
              )}
            </span>
          </span>

          {awaitingReview > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-foreground px-2.5 py-1 font-medium text-background">
              <ClipboardCheck className="size-3.5" aria-hidden="true" />
              {awaitingReview} to review
            </span>
          ) : (
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </Link>
  );
}
