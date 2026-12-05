import Link from 'next/link';

import { CartButton } from './cart';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/#gardens', label: 'Our gardens' },
  { href: '/wholesale', label: 'Wholesale' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1b1a17]/10 bg-[var(--ht-cream)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex items-center">
          <span className="font-[family-name:var(--font-tea)] text-[19px] font-semibold tracking-tight">
            Himalayan Tea Co.
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-7 text-sm text-[#1b1a17]/75 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[var(--ht-ink)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto sm:ml-0">
          <CartButton />
        </div>
      </div>
      <nav className="flex justify-center gap-6 border-t border-[#1b1a17]/8 py-2 text-sm text-[#1b1a17]/75 sm:hidden">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#1b1a17]/10 text-[var(--ht-ink)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-[family-name:var(--font-tea)] text-2xl">
            Himalayan Tea Co.
          </p>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-[var(--ht-ink)]/60">
            Single-estate tea from the hills of eastern Nepal, packed in small
            batches.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Shop</p>
          <ul className="mt-3 space-y-2 text-[var(--ht-ink)]/60">
            <li>
              <Link href="/shop" className="hover:text-[var(--ht-ink)]">
                All teas
              </Link>
            </li>
            <li>
              <Link href="/wholesale" className="hover:text-[var(--ht-ink)]">
                Wholesale price list
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium">Visit</p>
          <p className="mt-3 text-[var(--ht-ink)]/60">
            Ilam, Koshi Province, Nepal
          </p>
        </div>
      </div>
      <p className="border-t border-[#1b1a17]/10 py-4 text-center text-xs text-[var(--ht-ink)]/45">
        Site preview · built by Softmato
      </p>
    </footer>
  );
}
