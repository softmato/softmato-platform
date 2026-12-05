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
