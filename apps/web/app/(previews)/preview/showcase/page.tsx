/**
 * showcase.softmato.com — the eight sites from the home page's laptop, one
 * after another, filling the window. It is what the live preview on the
 * public portal demo (`/client-portal`) shows (founder, 2026-12-06).
 *
 * `proxy.ts` rewrites the host onto `/preview/showcase` like any preview.
 */
import type { Metadata } from 'next';

import { SiteShowcase } from '@/components/public/home/site-showcase';

export const metadata: Metadata = {
  title: { absolute: 'Sites we build · Softmato' },
  robots: { index: false, follow: false },
};

export default function ShowcasePreviewPage() {
  return (
    <div className="h-dvh bg-white">
      <SiteShowcase bare />
    </div>
  );
}
