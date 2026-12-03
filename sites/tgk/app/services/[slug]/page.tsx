/**
 * Service detail page. Frontmatter is the data (validated against ServiceFrontmatterSchema);
 * the 40 slugs come from content/services via the shared content loader.
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ServiceDetail } from '@/components/services/service-detail';
import { getCategories, type ServiceCardData } from '@/components/shared';
import { getService, getServices } from '@/lib/content';
import { ServiceFrontmatterSchema } from '@/lib/content-schemas';
import { webImage } from '@/lib/assets';
import { absUrl } from '@/lib/site';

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
  const url = absUrl(`/services/${slug}`);
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: url },
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      images: [{ url: webImage(s.image), alt: s.imageAlt }],
    },
    twitter: { card: 'summary_large_image', title: s.title, description: s.description },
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

  return (
    <ServiceDetail
      service={s}
      category={category}
      childCards={s.hub ? cards(category.children) : []}
      related={cards(s.related)}
    />
  );
}
