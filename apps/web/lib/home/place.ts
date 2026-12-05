/**
 * The photograph in the "where we are" section.
 *
 * A picture of the city made in Google Flow (2026-12-05) for the realistic
 * photo set in `public/home/photos`, standing in until the company has
 * photographs of its own. It replaced an Unsplash photo so the page's
 * pictures share one look.
 *
 * It carries no caption: the section already names the city beside its
 * coordinates. A stock photograph of an office with people in it would read as
 * a picture of this company's office and this company's staff, which is a
 * claim, and claims about the business wait for the founder. A picture of
 * Kathmandu is a picture of Kathmandu.
 *
 * Replace `src` with an R2 URL when the real photograph exists; nothing else
 * here changes.
 */
export const PLACE_PHOTO = {
  src: '/home/photos/himalaya-kathmandu.webp',
  alt: 'Rooftops across the Kathmandu valley, with the Himalaya behind',
  width: 1024,
  height: 1024,
} as const;

/** The one figure on this page that can be checked against something. */
export const PLACE_COORDINATES = {
  latitude: '27.7172° N',
  longitude: '85.3240° E',
  label: 'Kathmandu, Nepal',
} as const;

/**
 * The photos in the dome under the section: the city first, then the work.
 * All from the Google Flow set; none of them shows a client or claims one.
 */
export const PLACE_DOME = [
  { src: '/home/photos/patan.webp', alt: 'Patan Durbar Square in the morning' },
  { src: '/home/photos/dev-night.webp', alt: 'A developer at work at night' },
  { src: '/home/photos/boudhanath.webp', alt: 'Boudhanath stupa at sunset' },
  { src: '/home/photos/fiber-switch.webp', alt: 'Network cables in a switch' },
  { src: '/home/photos/street-dusk.webp', alt: 'A Kathmandu street at dusk' },
  { src: '/home/photos/circuit-board.webp', alt: 'A circuit board up close' },
  {
    src: '/home/photos/prayer-flags.webp',
    alt: 'Prayer flags above the valley',
  },
  {
    src: '/home/photos/dc-aisle.webp',
    alt: 'A row of servers in a data centre',
  },
];
