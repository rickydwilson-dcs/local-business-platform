import {
  createSiteUtils,
  formatPhone,
  telLink,
  mailtoLink,
  slugify,
} from '@platform/core-components/lib/site-utils';
import { siteConfig } from '@/site.config';

/**
 * Canonical origin. Derived from `siteConfig.domain`, NOT `NEXT_PUBLIC_SITE_URL`: that variable
 * falls back to localhost, so a build without it would emit localhost canonicals, sitemap entries
 * and JSON-LD ids. `app/layout.tsx`'s `metadataBase` uses the same rule.
 */
export const SITE_ORIGIN = `https://${siteConfig.domain}`;

const { absUrl } = createSiteUtils(SITE_ORIGIN);
export { absUrl, formatPhone, telLink, mailtoLink, slugify };
