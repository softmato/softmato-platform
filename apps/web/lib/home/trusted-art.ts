/**
 * The art on the wall's unnamed tiles: real-looking photos of the tech we
 * work with (servers, code, boards, screens), made in Google Flow on
 * 2026-12-05. Things, never faces or logos, since those would be claims about
 * customers. The tint is only seen while a photo loads.
 *
 * Order is the order the tiles are filled, left to right, top to bottom, so
 * neighbours are kept different. The middle three (index 4–6) are the
 * ones a phone shows.
 */
export const TRUSTED_ART = [
  { src: '/home/photos/dc-aisle.webp', tint: '#3b82f6' },
  { src: '/home/photos/circuit-board.webp', tint: '#f97316' },
  { src: '/home/photos/fiber-switch.webp', tint: '#8b5cf6' },
  { src: '/home/photos/code-monitor.webp', tint: '#f59e0b' },
  { src: '/home/photos/storage-array.webp', tint: '#ec4899' },
  { src: '/home/photos/server-cables.webp', tint: '#06b6d4' },
  { src: '/home/photos/dev-night.webp', tint: '#6366f1' },
  { src: '/home/photos/analytics-laptop.webp', tint: '#10b981' },
  { src: '/home/photos/server-room.webp', tint: '#a855f7' },
  { src: '/home/photos/tablet-design.webp', tint: '#0ea5e9' },
  { src: '/home/photos/app-mockups.webp', tint: '#22c55e' },
] as const;

export type TrustedArt = (typeof TRUSTED_ART)[number];
