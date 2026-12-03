import type { FooterTown } from '@/components/site-footer';

/**
 * Orders the location content into the prototype's display order (`siteConfig.serviceAreas`).
 * Fails loudly if the config and content disagree: a town in config without a page, or a page
 * not in config, would otherwise drop out of (or silently append to) the footer.
 */
export function orderTowns(
  order: readonly string[],
  locations: ReadonlyArray<{ slug: string; name?: unknown; title?: unknown }>
): FooterTown[] {
  const byName = new Map<string, string>();
  for (const loc of locations) {
    const name = String(loc.name ?? loc.title ?? '');
    if (!name) throw new Error(`location "${loc.slug}" has no name/title`);
    byName.set(name, loc.slug);
  }
  const missing = order.filter((n) => !byName.has(n));
  if (missing.length) throw new Error(`serviceAreas with no location page: ${missing.join(', ')}`);
  const extra = [...byName.keys()].filter((n) => !order.includes(n));
  if (extra.length) throw new Error(`location pages not in serviceAreas: ${extra.join(', ')}`);
  return order.map((name) => ({ name, slug: byName.get(name) as string }));
}
