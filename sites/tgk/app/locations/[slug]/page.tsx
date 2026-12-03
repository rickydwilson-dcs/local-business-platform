import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { webImage } from '@/lib/assets';
import { LocationDetail } from '@/components/locations/location-detail';
import { loadLocation } from '@/components/locations/load-location';
import { getLocations, getService } from '@/lib/content';
import { ServiceFrontmatterSchema } from '@/lib/content-schemas';
import { JsonLd } from '@/components/shared';
import { pageSocial } from '@/lib/seo';
import { absUrl } from '@/lib/site';
import { getBreadcrumbSchema, getFAQSchema } from '@/lib/schema';

export const dynamic = 'force-static';
export const dynamicParams = false;

type Params = { slug: string };

export async function generateStaticParams() {
  const locations = await getLocations();
  return locations.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const loc = await loadLocation(slug);
  return {
    title: loc.name,
    description: loc.description,
    alternates: { canonical: absUrl(`/locations/${slug}`) },
    ...pageSocial({
      title: loc.name,
      description: loc.description,
      path: `/locations/${slug}`,
      image: { url: webImage(loc.image), alt: loc.imageAlt },
    }),
  };
}

export default async function LocationPageRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  let loc;
  try {
    loc = await loadLocation(slug);
  } catch {
    notFound();
  }

  const popular = await Promise.all(
    loc.popular.map(async (s) => {
      const { frontmatter } = await getService(s);
      const svc = ServiceFrontmatterSchema.parse(frontmatter);
      return { slug: s, title: svc.title, image: svc.image };
    })
  );
  const nearby = await Promise.all(
    loc.nearby.map(async (n) => ({ slug: n, name: (await loadLocation(n)).name }))
  );

  const path = `/locations/${slug}`;

  return (
    <>
      <LocationDetail location={loc} popular={popular} nearby={nearby} />
      <JsonLd
        data={[
          getFAQSchema(
            loc.faqs.map((f) => ({ question: f.q, answer: f.a })),
            path
          ),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Areas', url: '/locations' },
            { name: loc.name, url: path },
          ]),
        ]}
      />
    </>
  );
}
