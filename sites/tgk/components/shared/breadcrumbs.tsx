import Link from 'next/link';
import { Fragment } from 'react';

export interface Crumb {
  label: string;
  /** Omit on the current page (last crumb). */
  href?: string;
}

export interface BreadcrumbsProps {
  items: Crumb[];
}

/** `<nav class="crumbs">` (current page is bare text: `.crumbs span` is the red separator): linked ancestors, plain-text current page, "/" separators. */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <div className="wrap">
        {items.map((item, i) => (
          <Fragment key={`${item.label}-${i}`}>
            {i > 0 && (
              <>
                {' '}
                <span>/</span>{' '}
              </>
            )}
            {item.href ? <Link href={item.href}>{item.label}</Link> : item.label}
          </Fragment>
        ))}
      </div>
    </nav>
  );
}
