/**
 * Core Sitemap: the home page and the static pages.
 *
 * Section sitemaps hold the dynamic children, so no URL appears twice across the index:
 * - /services/sitemap.xml   (the 40 service pages)
 * - /locations/sitemap.xml  (the 19 location pages)
 *
 * Submit /sitemap-index.xml to Google Search Console. URLs use the canonical origin
 * (`lib/site.ts`), never the env-dependent `siteConfig.url`.
 */

import type { MetadataRoute } from 'next';
import { absUrl } from '@/lib/site';
import { STATIC_PAGES } from '@/lib/sitemap-pages';

/**
 * `/services` and `/locations` are listed in the section sitemaps' place here, because the
 * section sitemaps contain only children. Together the three sitemaps list each URL once.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: absUrl(path),
    lastModified,
    changeFrequency,
    priority,
  }));
}
