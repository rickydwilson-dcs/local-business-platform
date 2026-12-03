/**
 * Service detail page. Frontmatter is the data (validated against ServiceFrontmatterSchema);
 * the 40 slugs come from content/services via the shared content loader.
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ServiceDetail, serviceCrumbs } from '@/components/services/service-detail';
import { getCategories, JsonLd, type ServiceCardData } from '@/components/shared';
import { getService, getServices } from '@/lib/content';
import { ServiceFrontmatterSchema } from '@/lib/content-schemas';
import { webImage } from '@/lib/assets';
import { absUrl } from '@/lib/site';
import { pageSocial } from '@/lib/seo';
import { getBreadcrumbSchema, getFAQSchema, getServiceSchema } from '@/lib/schema';

export const dynamic = 'force-static';
export const dynamicParams = false;

type Params = { slug: string };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map(({ slug }) => ({ slug }));
}

async function loadService(slug: string) {
  try {
    const { frontmatter } = await getService(slug);
    return ServiceFrontmatterSchema.parse(frontmatter);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const s = await loadService(slug);
  if (!s) return {};
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: absUrl(`/services/${slug}`) },
    ...pageSocial({
      title: s.title,
      description: s.description,
      path: `/services/${slug}`,
      image: { url: webImage(s.image), alt: s.imageAlt },
    }),
  };
}

export default async function ServicePageRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const s = await loadService(slug);
  if (!s) notFound();

  const category = getCategories().find((c) => c.slug === s.category);
  if (!category) notFound();

  const all = await getServices();
  const bySlug = new Map(all.map((x) => [x.slug, x]));
  const card = (k: string): ServiceCardData | null => {
    const x = bySlug.get(k);
    return x ? { slug: k, title: x.title, image: String(x.image) } : null;
  };
  const cards = (keys: string[]) => keys.map(card).filter((c): c is ServiceCardData => c !== null);

  const path = `/services/${slug}`;
  const crumbs = serviceCrumbs(s, category);

  return (
    <>
      <ServiceDetail
        service={s}
        category={category}
        childCards={s.hub ? cards(category.children) : []}
        related={cards(s.related)}
      />
      <JsonLd
        data={[
          getServiceSchema({
            name: s.title,
            description: s.description,
            path,
            serviceType: category.name,
          }),
          getFAQSchema(
            s.faqs.map((f) => ({ question: f.q, answer: f.a })),
            path
          ),
          getBreadcrumbSchema(
            crumbs.map((c, i) => ({
              name: c.label,
              // The current page has no href in the UI; its canonical path is used here.
              url: c.href ?? (i === crumbs.length - 1 ? path : '/'),
            }))
          ),
        ]}
      />
    </>
  );
}
