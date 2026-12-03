import Link from 'next/link';
import { Fragment } from 'react';

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Prototype `<nav class="crumbs">`. Local copy: components/shared/* is owned by another agent,
 * so this duplicates the shared breadcrumb until that lands.
 */
export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <div className="wrap">
        {items.map((c, i) => (
          <Fragment key={c.label}>
            {i > 0 && (
              <>
                {' '}
                <span>/</span>{' '}
              </>
            )}
            {c.href ? <Link href={c.href}>{c.label}</Link> : c.label}
          </Fragment>
        ))}
      </div>
    </nav>
  );
}
