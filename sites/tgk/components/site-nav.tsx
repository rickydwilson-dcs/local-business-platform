'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

export interface SiteNavItem {
  label: string;
  href: string;
}

export interface SiteNavProps {
  items: SiteNavItem[];
  phoneDisplay: string;
  phoneTel: string;
  cta: { label: string; href: string };
}

/**
 * Port of the prototype's menu (app.js, first IIFE): one `<nav class="nav">` that is the desktop
 * nav above 62rem and an `.open`-toggled dropdown below it. The dropdown is `position: absolute;
 * top: 100%` of `.site-header` (tgk.css), not a `fixed inset-0` dialog, and `.site-header` has
 * no `backdrop-filter` or `transform`, so there is no containing-block trap to avoid.
 * Additions for an SPA: closes when a link inside it is followed (the prototype got that for free
 * from full page loads).
 */
export function SiteNav({ items, phoneDisplay, phoneTel, cta }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function onNavClick(e: MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest('a')) close();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="nav-toggle"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls="site-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Close' : 'Menu'}
      </button>
      <nav
        className={open ? 'nav open' : 'nav'}
        id="site-nav"
        aria-label="Primary"
        onClick={onNavClick}
      >
        <ul>
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
        <a className="tel" href={`tel:${phoneTel}`}>
          {phoneDisplay}
        </a>
        <Link className="btn" href={cta.href}>
          {cta.label}
        </Link>
      </nav>
    </>
  );
}
