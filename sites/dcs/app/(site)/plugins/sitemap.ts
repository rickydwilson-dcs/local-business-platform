import type { MetadataRoute } from 'next';
import { getPlugins } from '@/lib/plugins';
import { siteConfig } from '@/site.config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const plugins = await getPlugins();
  return [
    ...plugins.map((p) => ({
      url: `${siteConfig.url}/plugins/${p.slug}`,
      lastModified: p.updated ? new Date(`${p.updated}T00:00:00Z`) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
