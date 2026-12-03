import { getLocation } from '@/lib/content';
import { LocationFrontmatterSchema, type LocationFrontmatter } from '@/lib/content-schemas';

/** Reads a location MDX file and validates its frontmatter against the TGK schema. */
export async function loadLocation(slug: string): Promise<LocationFrontmatter> {
  const { frontmatter } = await getLocation(slug);
  // The shared loader adds a derived `title`; the TGK schema is strict and uses `name`.
  const { title: _title, ...data } = frontmatter as unknown as Record<string, unknown>;
  return LocationFrontmatterSchema.parse(data);
}
