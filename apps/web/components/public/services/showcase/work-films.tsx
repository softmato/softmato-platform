'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Play } from 'lucide-react';

import { MediaViewer } from '@/components/public/media/media-viewer';

export interface WorkFilm {
  name: string;
  /** What it is, in a few words. */
  kind: string;
  /** "0:41" */
  length: string;
  /** Upright (9:16) MP4 on R2. */
  src: string;
  /** Its cover, from `public/services/work/`. */
  poster: string;
}

/**
 * Upright films we made, as covers in a row; on a phone the row swipes. Only
 * the covers load with the page. A film is fetched when it is opened, and
 * plays with sound in the site's full-screen viewer.
 */
export function WorkFilms({ films }: { films: WorkFilm[] }) {
  const [open, setOpen] = useState<WorkFilm | null>(null);

  return (
    <>
      <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto p-1 [scrollbar-width:none] sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible [&::-webkit-scrollbar]:hidden">
        {films.map((film) => (
          <li
            key={film.src}
            className="w-[72%] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none"
          >
            <button
              type="button"
              onClick={() => setOpen(film)}
              aria-haspopup="dialog"
              aria-label={`Play video: ${film.name}, ${film.kind}`}
              className="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-3xl border border-border bg-muted text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={film.poster}
                alt=""
                width={720}
                height={1280}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-24 text-white">
                <span>
                  <span className="block text-[17px] font-semibold leading-snug">
                    {film.name}
                  </span>
                  <span className="mt-0.5 block text-[14px] text-white/80">
                    {film.kind} · <span className="numeric">{film.length}</span>
                  </span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-neutral-950 shadow-float transition-transform duration-300 group-hover:scale-105">
                  <Play className="size-5 translate-x-px fill-current" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open
        ? createPortal(
            <MediaViewer
              src={open.src}
              alt={`${open.name}, ${open.kind}`}
              video
              onClose={() => setOpen(null)}
            />,
            document.body,
          )
        : null}
    </>
  );
}
