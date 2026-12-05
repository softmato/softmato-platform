'use client';

import { useEffect, useState, type ReactNode } from 'react';

import GradientWaves from '@/components/react-bits/gradient-waves';
import ScrollExpand from '@/components/react-bits/scroll-expand';
import { PREVIEW_HOST } from '@/lib/home/live-preview';

import { LiveBuildSite } from './live-build-site';

/**
 * The live-preview chapter's picture: the café site the portal frames, held
 * small in a rounded window over the Aurora waves, opening to fill the screen
 * as the reader scrolls (React Bits' ScrollExpand over its GradientWaves).
 * Once it is open, what the portal holds (`children`) rises over it.
 *
 * It replaced the editor-and-browser build on 2026-12-05 at the founder's
 * pick: the header promises the site itself, so the site is what grows.
 *
 * The site is the same `LiveBuildSite` the old build assembled, read without
 * a `BuildContext`, so every section is simply there. Decorative: the heading,
 * lede and the points carry the meaning.
 *
 * A phone gets a wider, shorter window to start from, or it opens on a sliver.
 */
export function PreviewExpand({ children }: { children: ReactNode }) {
  const narrow = useNarrow();
  const startHeight = narrow ? 46 : 62;
  const inset = (100 - startHeight) / 2;

  return (
    <div className="relative mt-12 w-full sm:mt-16">
      <ScrollExpand
        useWindowScroll
        startWidth={narrow ? 86 : 54}
        startHeight={startHeight}
        startRadius={narrow ? 18 : 28}
        endRadius={0}
        mediaZoom={1}
        scrollDistance={1}
        holdDistance={0.6}
        overlayScrim={0.55}
        backdrop={
          <>
            <AuroraBackdrop />
            <AddressPill inset={inset} />
          </>
        }
        media={<SitePreview inset={inset} />}
      >
        {children}
      </ScrollExpand>
    </div>
  );
}

/**
 * The Aurora preset (wave #34d399, amplitude 2.6, swell 38, light angle 170,
 * speed 0.35) in light mode, so it lays green light on the page's own ground
 * instead of a dark band. Faded at the top and bottom into the page.
 */
function AuroraBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
    >
      <GradientWaves
        lightMode
        horizonColor="#a7f3d0"
        waveColor="#34d399"
        crestColor="#ecfdf5"
        amplitude={2.6}
        swell={38}
        lightAngle={170}
        speed={0.35}
        grain={0.08}
        mouseInteraction={false}
        swellOnClick={false}
        dpr={1.5}
      />
    </div>
  );
}

/**
 * The site, pushed down by the window's starting inset so its header sits at
 * the top of the small window rather than above it. The café's header is dark
 * once built, so the band above it reads as more header as the window opens.
 */
function SitePreview({ inset }: { inset: number }) {
  return (
    <div
      aria-hidden="true"
      inert
      className="absolute inset-0 overflow-hidden bg-slate-950"
      style={{ paddingTop: `${inset}svh` }}
    >
      <LiveBuildSite />
    </div>
  );
}

/** The preview address, under the small window; the window covers it as it opens. */
function AddressPill({ inset }: { inset: number }) {
  return (
    <div
      className="absolute inset-x-0 flex justify-center px-6"
      style={{ bottom: `${Math.max(2, inset / 2 - 2.5)}svh` }}
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 font-mono text-[12px] text-muted-foreground shadow-[0_8px_24px_-12px_rgba(6,20,15,0.35)] ring-1 ring-border backdrop-blur">
        <span className="size-1.5 rounded-full bg-primary" />
        https://<span className="text-foreground">{PREVIEW_HOST}</span>
      </span>
    </div>
  );
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return narrow;
}
