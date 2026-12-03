import type { Metadata } from 'next';
import { webImage } from '@/lib/assets';
import { absUrl } from '@/lib/site';

/**
 * Default Open Graph / Twitter image: the homepage hero (`van`), served from the R2 host that
 * `lib/assets.ts` owns and `next.config.ts` allow-lists. Crawlers fetch it directly, so CSP does
 * not apply to it.
 */
export const OG_IMAGE_URL = webImage('van');
export const OG_IMAGE_ALT = 'A van with vehicle graphics made by The Graphic Kings';

interface PageSocialOptions {
  title: string;
  description: string;
  /** Site-relative path, e.g. `/about`. */
  path: string;
  image?: { url: string; alt: string };
}

/**
 * `openGraph` + `twitter` for a page. Next replaces (does not merge) a parent's `openGraph`
 * object when a page sets its own, so every page that sets one must restate the image: use this.
 */
export function pageSocial({
  title,
  description,
  path,
  image = { url: OG_IMAGE_URL, alt: OG_IMAGE_ALT },
}: PageSocialOptions): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      type: 'website',
      locale: 'en_GB',
      siteName: 'The Graphic Kings',
      title,
      description,
      url: absUrl(path),
      images: [{ url: image.url, alt: image.alt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
