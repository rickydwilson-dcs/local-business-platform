import Link from 'next/link';

interface CrumbsProps {
  /** Label of the current page (the last, unlinked crumb). */
  current: string;
}

/**
 * Prototype `nav.crumbs` breadcrumb: Home / <current>. Local to the About and Portfolio pages;
 * Agent B's components/shared may carry an equivalent, in which case this can be swapped for it.
 */
export function Crumbs({ current }: CrumbsProps) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <div className="wrap">
        <Link href="/">Home</Link> <span>/</span> {current}
      </div>
    </nav>
  );
}
