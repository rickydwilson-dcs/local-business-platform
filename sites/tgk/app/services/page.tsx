/**
 * Services hub: seven category bands over the 40 service pages.
 * Categories come from content/categories.json, titles from service frontmatter.
 */

import type { Metadata } from 'next';
import { ServicesHub, type HubCategory } from '@/components/services/services-hub';
import { getCategories } from '@/components/shared';
import { getServices } from '@/lib/content';
import { absUrl } from '@/lib/site';
import { pageSocial } from '@/lib/seo';

export const dynamic = 'force-static';

const DESCRIPTION =
  'Vehicle graphics, signs, banners, large format, stickers, print and design from The Graphic Kings in East Sussex.';

export const metadata: Metadata = {
  title: 'Services',
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/services') },
  ...pageSocial({ title: 'Services', description: DESCRIPTION, path: '/services' }),
};

export default async function ServicesPageRoute() {
  const services = await getServices();
  const titles = new Map(services.map((s) => [s.slug, s.title]));

  const categories: HubCategory[] = getCategories().map((category) => ({
    category,
    links: [category.slug, ...category.children].map((slug) => ({
      slug,
      title: titles.get(slug) ?? slug,
    })),
  }));

  return <ServicesHub categories={categories} />;
}
