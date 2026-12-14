export interface TrustTile {
  title: string;
  text: string;
}

/** The three reasons every service page shares. */
const SHARED: TrustTile[] = [
  {
    title: 'A registered company',
    text: 'Softmato Technology Pvt Ltd is registered in Nepal and works from Kathmandu.',
  },
  {
    title: 'People you can reach',
    text: 'We work Sunday to Friday, and usually reply within a working day.',
  },
  {
    title: 'Scope in writing',
    text: 'Every project starts with a written scope, so you know what you are paying for.',
  },
];

/**
 * Four reasons to believe us, the last one the service's own. Each is already
 * stated somewhere else on this site (about, careers, contact, the scope band,
 * the SEO answer): nothing here is a promise the rest of the site does not make.
 */
export function TrustTiles({ own }: { own: TrustTile }) {
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {[...SHARED, own].map((tile) => (
        <li key={tile.title} className="border-t border-foreground pt-5">
          <h3 className="headline text-[19px]">{tile.title}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
            {tile.text}
          </p>
        </li>
      ))}
    </ul>
  );
}
