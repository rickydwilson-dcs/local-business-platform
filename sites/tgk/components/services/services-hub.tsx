import Link from 'next/link';
import type { Category } from '@/lib/content-schemas';
import { Breadcrumbs, PageImage, QuoteBand, serviceHref } from '@/components/shared';

export interface HubCategory {
  category: Category;
  /** Hub service first, then children, with titles from their frontmatter. */
  links: Array<{ slug: string; title: string }>;
}

export interface ServicesHubProps {
  categories: HubCategory[];
}

/** /services: split hero with jump links, one band per category, "No full wraps" note, CTA band. */
export function ServicesHub({ categories }: ServicesHubProps) {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Services' }]} />
      <section className="hero-split">
        <div className="hero-copy-in">
          <p className="label">Services</p>
          <h1 className="display">What we make</h1>
          <p className="lead">
            Seven families, forty ways to put your name on something. Pick the one nearest and
            we&apos;ll take it from there.
          </p>
          <ul className="jump">
            {categories.map(({ category }, i) => (
              <li key={category.slug}>
                <a href={`#c${i + 1}`}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-pic-in stripe">
          <PageImage
            imageKey="wall"
            alt="A wall graphic made by The Graphic Kings"
            width={1800}
            height={1195}
            priority
          />
        </div>
      </section>

      {categories.map(({ category, links }, i) => (
        <section
          key={category.slug}
          className={i % 2 ? 'cat cat--flip' : 'cat'}
          id={`c${i + 1}`}
          aria-labelledby={`c${i + 1}h`}
        >
          <div className="cat-pic stripe">
            <PageImage imageKey={category.img} alt={`${category.name} by The Graphic Kings`} />
          </div>
          <div className="cat-body">
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <h2 id={`c${i + 1}h`} className="display">
              {category.name}
            </h2>
            <p>{category.blurb}</p>
            <ul className="subs">
              {links.map((l) => (
                <li key={l.slug}>
                  <Link href={serviceHref(l.slug)}>
                    {l.title}
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="note-band">
        <div className="wrap">
          <p>
            <strong>No full vehicle wraps.</strong> Lettering, partial graphics and livery only.
          </p>
          <a href="https://www.theclothingkings.co.uk/" rel="noopener">
            Clothing and workwear &rarr; The Clothing Kings
          </a>
        </div>
      </section>

      <QuoteBand lines={['Not sure which', 'one you need?']} />
    </>
  );
}
