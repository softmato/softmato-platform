import Link from 'next/link';
import { ArrowLeft, CalendarDays, Flag, ListChecks } from 'lucide-react';

import type { Project } from '@softmato/db';

import { BsDate } from '@/components/ui/bs-date';
import { StageProgress } from '@/components/projects/stage-progress';
import { dayDate, relativeDue } from '@/lib/projects/dates';

import { StatusPill } from './status-pill';

function Chip({
  icon: Icon,
  children,
}: {
  icon: typeof Flag;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-foreground/80 ring-1 ring-inset ring-border">
      <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {children}
    </span>
  );
}

/** The top of a project page: name, state, dates and progress. */
export function ProjectHero({
  project,
  stagesDone,
  stagesTotal,
}: {
  project: Project;
  stagesDone: number;
  stagesTotal: number;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <div>
        <div className="min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All projects
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="display text-[30px] sm:text-[40px]">
              {project.name}
            </h1>
            <StatusPill status={project.status} />
          </div>

          {project.summary ? (
            <p className="mt-3 max-w-[62ch] whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
              {project.summary}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2">
            {project.startsOn ? (
              <Chip icon={CalendarDays}>
                Started <BsDate date={dayDate(project.startsOn)} />
              </Chip>
            ) : null}
            {project.dueOn ? (
              <Chip icon={Flag}>
                Due <BsDate date={dayDate(project.dueOn)} />
                {project.status === 'active'
                  ? ` · ${relativeDue(project.dueOn)}`
                  : ''}
              </Chip>
            ) : null}
            {stagesTotal > 0 ? (
              <Chip icon={ListChecks}>
                {stagesDone} of {stagesTotal} stages done
              </Chip>
            ) : null}
          </div>

          {stagesTotal > 0 ? (
            <StageProgress
              total={stagesTotal}
              done={stagesDone}
              className="mt-5 max-w-md"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
