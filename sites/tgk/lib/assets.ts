/**
 * The one place the site's image host and key prefix live.
 *
 * Images are served from the production `tgk/` prefix, copied from the approved prototype's
 * prefix by tools/copy-tgk-assets-to-r2.ts (177 objects, relative paths preserved).
 * The host must stay allow-listed in next.config.ts (CSP img-src and images.remotePatterns).
 */
export const R2_HOST = 'pub-a159d5c51e44442897e06986a53dda1d.r2.dev';

export const R2_ASSET_BASE = `https://${R2_HOST}/tgk`;

/** Brand artwork: logos for TGK and the sister Kings companies. */
export function brandImage(file: string): string {
  return `${R2_ASSET_BASE}/img/brand/${file}`;
}

/** Page imagery (`assets/img/web/<key>.jpg` in the prototype). */
export function webImage(key: string): string {
  return `${R2_ASSET_BASE}/img/web/${key}.jpg`;
}

/** Brand logos used by the shell (header and Kings-family footer row). */
export const BRAND_LOGOS = {
  tgk: { src: brandImage('tgk-logo.svg'), width: 86, height: 85 },
  ttk: { src: brandImage('ttk-logo.png'), width: 204, height: 240 },
  tck: { src: brandImage('tck-logo.png'), width: 502, height: 504 },
} as const;
