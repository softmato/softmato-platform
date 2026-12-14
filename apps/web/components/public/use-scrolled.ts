'use client';

import { useEffect, useState } from 'react';

/**
 * Whether the page has been scrolled far enough for content to have reached
 * the fixed header.
 *
 * The threshold is a few pixels rather than zero so that the rubber-band at
 * the top of a trackpad scroll, and a browser restoring a scroll position of
 * `1`, do not flicker the header's ground on and off.
 *
 * **An IntersectionObserver on a 1px sentinel, not a scroll listener.** The
 * listener read `window.scrollY` once a frame, and that read is not free: it
 * forces a synchronous layout whenever something has written styles earlier in
 * the frame, which on the home page is every frame (Lenis, GSAP, the payments
 * bento). Profiled 2026-12-11: 1.35 s of forced layout for one wheel pass
 * through the payments chapter, the chapter's long-task train at 30 fps. The
 * observer runs off the main thread's frame budget and fires only when the
 * answer changes. It also catches a restored scroll position on reload.
 */
export function useScrolled(threshold = 12): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    /*
     * Absolutely positioned against the initial containing block (no body
     * ancestor is positioned), so it sits `threshold` px below the top of
     * the document whatever the page renders.
     */
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = `position:absolute;top:${threshold}px;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden`;
    document.body.append(sentinel);

    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    observer.observe(sentinel);

    return () => {
      observer.disconnect();
      sentinel.remove();
    };
  }, [threshold]);

  return scrolled;
}
