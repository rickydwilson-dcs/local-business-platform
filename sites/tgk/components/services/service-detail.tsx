import type { Category, ServiceFrontmatter } from '@/lib/content-schemas';
import {
  Breadcrumbs,
  CtaButtons,
  FaqSection,
  PageImage,
  QuoteBand,
  RelatedSection,
  ServiceCards,
  serviceHref,
  type Crumb,
  type ServiceCardData,
} from '@/components/shared';

export interface ServiceDetailProps {
  service: ServiceFrontmatter;
  category: Category;
  /** Cards for the hub's children (hub services only). */
  childCards?: ServiceCardData[];
  related: ServiceCardData[];
}

/** Visible breadcrumb trail for a service page; the page's BreadcrumbList JSON-LD reuses it. */
export function serviceCrumbs(s: ServiceFrontmatter, category: Category): Crumb[] {
  return s.hub
    ? [{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: s.title }]
    : [
        { label: 'Home', href: '/' },
        { label: 'Services', href: '/services' },
        { label: category.name, href: serviceHref(category.slug) },
        { label: s.title },
      ];
}

/** Service page body: hero, intro, (hub: children), when/what, steps, FAQs, related, CTA band. */
export function ServiceDetail({
  service: s,
  category,
  childCards = [],
  related,
}: ServiceDetailProps) {
  const crumbs = serviceCrumbs(s, category);

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <section className="sd-hero">
        <div className="sd-copy">
          <p className="label">{category.name}</p>
          <h1 className="display">{s.title}</h1>
          <p className="lead">{s.lead}</p>
          <CtaButtons />
          {s.category === 'vehicle-graphics' && (
            <p className="nowrap-note">No full wraps. Lettering and partial graphics only.</p>
          )}
        </div>
        <div className="sd-pic">
          <PageImage imageKey={s.image} alt={s.imageAlt} width={1800} height={1018} priority />
        </div>
      </section>

      <section className="sd-intro">
        <div className="wrap">
          <p className="lead">{s.intro}</p>
        </div>
      </section>

      {s.hub && childCards.length > 0 && (
        <RelatedSection id="kids" heading="In this category">
          <ServiceCards items={childCards} hub />
        </RelatedSection>
      )}

      <section className="sd-two" aria-labelledby="good-h">
        <div className="wrap two">
          <div>
            <h2 id="good-h" className="display">
              When you need it
            </h2>
            <ul className="ticks">
              {s.whenNeeded.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="kit">
            <h2 className="display">What you get</h2>
            <ul className="ticks ticks--on-paper">
              {s.whatYouGet.map((x) => (
                <li key={x.title}>
                  <b>{x.title}.</b> {x.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sd-steps" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h" className="display">
            How it works
          </h2>
          <ol className="steps">
            {s.steps.map((x) => (
              <li key={x.title}>
                <b>{x.title}</b>
                <span>{x.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqSection items={s.faqs} />

      {related.length > 0 && (
        <RelatedSection id="rel" heading="Related">
          <ServiceCards items={related} />
        </RelatedSection>
      )}

      <QuoteBand lines={['Tell us what', 'you need.']} />
    </>
  );
}
