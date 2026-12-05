import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import nextConfig from '../next.config';
import { HERO_QUALITY, PHOTO_QUALITY } from '../lib/image-sizes';

/**
 * Guards the image optimisation. Both regressions are silent: the page looks identical and only a
 * Lighthouse run shows each 743px slot downloading a 450 KB, 1790px JPEG.
 *
 * `next/image` is mocked in the render tests, which strip `unoptimized`, so the flag has to be
 * checked in the source.
 */

const SITE = path.resolve(__dirname, '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.tsx$/.test(name) ? [full] : [];
  });
}

/** Files that may keep `unoptimized`: SVG logos, and portfolio thumbs that are already small WebP. */
const ALLOWED = new Set([
  'components/site-header.tsx',
  'components/site-footer.tsx',
  'components/portfolio/portfolio-gallery.tsx',
]);

describe('image optimisation', () => {
  it('does not mark R2 JPEG photos unoptimized', () => {
    const offenders = [
      ...sourceFiles(path.join(SITE, 'app')),
      ...sourceFiles(path.join(SITE, 'components')),
    ]
      .map((f) => path.relative(SITE, f))
      .filter((f) => !ALLOWED.has(f))
      .filter((f) => /\bunoptimized\b/.test(readFileSync(path.join(SITE, f), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('serves AVIF then WebP and allows the qualities the site asks for', () => {
    const images = nextConfig.images!;
    expect(images.formats).toEqual(['image/avif', 'image/webp']);
    for (const q of [HERO_QUALITY, PHOTO_QUALITY]) expect(images.qualities).toContain(q);
  });
});
