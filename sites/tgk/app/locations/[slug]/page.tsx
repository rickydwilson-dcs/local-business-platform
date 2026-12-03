import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LocationDetail } from '@/components/locations/location-detail';
import { loadLocation } from '@/components/locations/load-location';
import { getLocations, getService } from '@/lib/content';
import { ServiceFrontmatterSchema } from '@/lib/content-schemas';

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
    alternates: { canonical: `/locations/${slug}` },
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

  return <LocationDetail location={loc} popular={popular} nearby={nearby} />;
}
