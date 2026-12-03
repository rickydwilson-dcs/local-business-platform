import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageImage } from './page-image';
import { serviceHref } from './links';

export interface ServiceCardData {
  slug: string;
  title: string;
  /** IMAGE_KEYS entry from the service's frontmatter `image`. */
  image: string;
}

export function ServiceCard({ slug, title, image }: ServiceCardData) {
  return (
    <Link href={serviceHref(slug)}>
      <PageImage imageKey={image} alt="" />
      <span>{title}</span>
    </Link>
  );
}

export interface ServiceCardsProps {
  items: ServiceCardData[];
  /** Wider card layout used for a hub's children (`rel--hub`). */
  hub?: boolean;
}

/** Grid of image cards (`.rel`) linking to services. */
export function ServiceCards({ items, hub = false }: ServiceCardsProps) {
  return (
    <div className={hub ? 'rel rel--hub' : 'rel'}>
      {items.map((s) => (
        <ServiceCard key={s.slug} {...s} />
      ))}
    </div>
  );
}

export interface RelatedSectionProps {
  /** Unique id prefix for the heading (e.g. "rel", "kids", "lw"). */
  id: string;
  heading: string;
  children: ReactNode;
}

/** `.sd-rel` section wrapper around a ServiceCards grid. */
export function RelatedSection({ id, heading, children }: RelatedSectionProps) {
  return (
    <section className="sd-rel" aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <h2 id={`${id}-h`} className="display">
          {heading}
        </h2>
        {children}
      </div>
    </section>
  );
}
