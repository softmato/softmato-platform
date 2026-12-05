/**
 * Copy for "Made for businesses like yours" (`businesses-section.tsx`).
 *
 * The kinds of business we build for, each with what we would make for it.
 * These are examples of the work, not clients: the founder has no client
 * list yet (2026-12-05), so no name, logo or "trusted by" goes here. Photos
 * are from the Google Flow set in `public/home/photos`. `w`/`h` only set each
 * tile's shape in the grid; the photos are square and cropped to fit.
 */
export const BUSINESSES_HEADING = 'Made for businesses like yours.';

export const BUSINESSES_LEDE =
  'Small shop or big school, the work is the same: a site people can find, and tools that save you time every day. Here is what we usually make.';

export interface Business {
  id: string;
  title: string;
  description: string;
  img: string;
  w: number;
  h: number;
}

const photo = (name: string) => `/home/photos/${name}.webp`;

export const BUSINESSES: Business[] = [
  {
    id: 'cafe',
    title: 'Cafés',
    description: 'Menu online, table QR orders, daily sales.',
    img: photo('cafe'),
    w: 4,
    h: 5,
  },
  {
    id: 'hotel',
    title: 'Hotels and homestays',
    description: 'Room booking with eSewa, Khalti or card.',
    img: photo('hotel'),
    w: 4,
    h: 3,
  },
  {
    id: 'school',
    title: 'Schools',
    description: 'Fees, results and notices in one app for parents.',
    img: photo('school'),
    w: 1,
    h: 1,
  },
  {
    id: 'clinic',
    title: 'Clinics',
    description: 'Appointments by phone, reminders by SMS.',
    img: photo('clinic'),
    w: 4,
    h: 5,
  },
  {
    id: 'trekking',
    title: 'Trekking agencies',
    description: 'Trip pages that rank on Google, and easy enquiries.',
    img: photo('trekking-agency'),
    w: 4,
    h: 3,
  },
  {
    id: 'restaurant',
    title: 'Restaurants',
    description: 'Kitchen orders, delivery and stock in one place.',
    img: photo('restaurant-kitchen'),
    w: 1,
    h: 1,
  },
  {
    id: 'grocery',
    title: 'Shops and groceries',
    description: 'Billing, stock and an online shop that stay in sync.',
    img: photo('grocery'),
    w: 4,
    h: 5,
  },
  {
    id: 'payments',
    title: 'Any counter',
    description: 'Take QR payments and see them on your phone.',
    img: photo('qr-payment'),
    w: 4,
    h: 3,
  },
  {
    id: 'online',
    title: 'Selling online',
    description: 'A shop app your customers can order from.',
    img: photo('phone-shop-app'),
    w: 1,
    h: 1,
  },
];
