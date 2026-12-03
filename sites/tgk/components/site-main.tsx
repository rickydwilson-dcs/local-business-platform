'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * `<main id="main">` for every page. On "/" it carries `tgk-home`, which switches off the ported
 * inner-page stylesheet (app/styles/tgk-inner.css): the prototype homepage loaded styles.css only,
 * and inner.css redefines `h1.display`, `.label`, `.cta`, `.quote` and `.towns a` in ways that
 * would otherwise restyle it. usePathname is available during SSR, so the class is in the first
 * HTML and updates on client navigation.
 */
export function SiteMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <main id="main" className={pathname === '/' ? 'tgk-home' : undefined}>
      {children}
    </main>
  );
}
