import type { MetadataRoute } from 'next';
import { getServices } from '@/lib/content';
import { IMAGE_KEYS } from '@/lib/content-schemas';
import { webImage } from '@/lib/assets';
import { absUrl } from '@/lib/site';

/**
 * The services child pages only. The `/services` index is listed in `app/sitemap.ts`, so no URL
 * appears in two sitemaps. Slugs come from the same loader as `generateStaticParams` on the
 * `[slug]` route, so every entry maps to a real page.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await getServices();
  const lastModified = new Date();

  return items.map((item) => {
    const image = String(item.image ?? '');
    const hasImage = (IMAGE_KEYS as readonly string[]).includes(image);
    return {
      url: absUrl(`/services/${item.slug}`),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      ...(hasImage && { images: [webImage(image)] }),
    };
  });
}
