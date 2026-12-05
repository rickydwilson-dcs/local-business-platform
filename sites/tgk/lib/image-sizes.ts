/**
 * `sizes` and `quality` for the site's R2 photos, served through next/image (Vercel's optimiser).
 *
 * The originals are ~1800px JPEGs of 350 to 500 KB. Without `sizes` the browser picks a candidate
 * for a full-viewport slot, and with `unoptimized` it gets the original regardless, so a 743px
 * slot downloaded a 1790px JPEG. Each value below is the slot's real width on the ported layout
 * (app/styles/tgk.css, tgk-inner.css); change them together with that CSS.
 *
 * Qualities must be listed in `images.qualities` in next.config.ts.
 */

/** Hero photo: priority, above the fold, so it keeps the higher quality. */
export const HERO_QUALITY = 72;
/** Everything else. */
export const PHOTO_QUALITY = 58;

/** Home hero and services/locations/about heroes: two columns from 62rem, full width below. */
export const SIZES_HERO = '(min-width: 62rem) 64vw, 100vw';
/** Home "Seven things we make" cards: 4 columns, then 2, then 1 below 40rem. */
export const SIZES_CARD = '(min-width: 62rem) 25vw, (min-width: 40rem) 50vw, 100vw';
/** Home use-case selector photo: 1.3fr of a 2-column view from 62rem, full width below. */
export const SIZES_SELECTOR = '(min-width: 62rem) 52vw, 100vw';
/** About hero photo: two columns from 62rem. */
export const SIZES_ABOUT = '(min-width: 62rem) 50vw, 100vw';
