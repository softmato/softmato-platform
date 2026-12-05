/**
 * The art on the wall's unnamed tiles: everyday, real-looking photos of
 * people working with screens, phones and tablets (made in Google Flow on
 * 2026-12-05). The founder asked for these over the earlier server, cable and
 * circuit-board shots, which read as too technical. No photo repeats one used
 * in "Made for businesses like yours", and none names or brands a customer.
 * The tint is only seen while a photo loads.
 *
 * Order is the order the tiles are filled, left to right, top to bottom, so
 * neighbours are kept different. The middle three (index 4–6) are the
 * ones a phone shows.
 */
export const TRUSTED_ART = [
  { src: '/home/photos/dev-typing.webp', tint: '#a16207' },
  { src: '/home/photos/analytics-laptop.webp', tint: '#10b981' },
  { src: '/home/photos/parcel.webp', tint: '#b45309' },
  { src: '/home/photos/wireframes.webp', tint: '#f59e0b' },
  { src: '/home/photos/app-testing.webp', tint: '#0ea5e9' },
  { src: '/home/photos/billing-tablet.webp', tint: '#ef4444' },
  { src: '/home/photos/seo-laptop.webp', tint: '#22c55e' },
  { src: '/home/photos/tablet-design.webp', tint: '#8b5cf6' },
  { src: '/home/photos/chat-assistant.webp', tint: '#f97316' },
  { src: '/home/photos/social-shoot.webp', tint: '#ec4899' },
  { src: '/home/photos/app-mockups.webp', tint: '#6366f1' },
] as const;

export type TrustedArt = (typeof TRUSTED_ART)[number];
