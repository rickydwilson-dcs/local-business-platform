/**
 * TGK content schemas (service, location, category, portfolio) and the
 * cross-reference check shared by scripts/validate-content.ts and the
 * content round-trip test. Frontmatter is the data; no content lives here.
 */

import { z } from 'zod';

export const IMAGE_KEYS = [
  'banner',
  'design',
  'fleet',
  'floor',
  'hoarding',
  'magnetic',
  'print',
  'rollerbanners',
  'shopfront',
  'signs',
  'stickers',
  'van',
  'wall',
  'window',
] as const;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const text = z.string().min(1);
const imageKey = z.enum(IMAGE_KEYS);
const faq = z.strictObject({ q: text, a: text });
const titledText = z.strictObject({ title: text, text });

export const ServiceFrontmatterSchema = z.strictObject({
  slug,
  title: text,
  category: slug,
  hub: z.boolean(),
  description: z.string().min(110).max(155),
  image: imageKey,
  imageAlt: text,
  lead: text,
  intro: text,
  whenNeeded: z.array(text).length(6),
  whatYouGet: z.array(titledText).length(4),
  steps: z.array(titledText).length(5),
  faqs: z.array(faq).min(4).max(6),
  related: z.array(slug).min(1),
  reviewFlags: z.array(text).min(1),
});

export const LocationFrontmatterSchema = z.strictObject({
  slug,
  name: text,
  description: z.string().min(110).max(155),
  image: imageKey,
  imageAlt: text,
  lead: text,
  local: text,
  popular: z.array(slug).length(5),
  nearby: z.array(slug).length(4),
  faqs: z.array(faq).length(3),
  reviewFlags: z.array(text).min(1),
});

export const CategorySchema = z.strictObject({
  slug,
  name: text,
  img: imageKey,
  blurb: text,
  children: z.array(slug).min(1),
});

export const PortfolioSchema = z.strictObject({
  categories: z.array(z.strictObject({ slug: text, label: text })).min(1),
  items: z.array(
    z.strictObject({
      id: text,
      cat: text,
      caption: text,
      alt: text,
      tw: z.number().int().positive(),
      th: z.number().int().positive(),
    })
  ),
  videos: z.array(z.unknown()),
});

export type ServiceFrontmatter = z.infer<typeof ServiceFrontmatterSchema>;
export type LocationFrontmatter = z.infer<typeof LocationFrontmatterSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Portfolio = z.infer<typeof PortfolioSchema>;

export const ILLUSTRATIVE_PREFIX = 'Illustrative mock-up';

/** Every string in a value, depth-first (used for the banned-text sweep). */
export function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object')
    Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

/** Cross-reference checks across a whole content set. Returns error strings. */
export function checkReferences(input: {
  services: Record<string, ServiceFrontmatter>;
  locations: Record<string, LocationFrontmatter>;
  categories: Category[];
  portfolio: Portfolio;
}): string[] {
  const { services, locations, categories, portfolio } = input;
  const errors: string[] = [];
  const catSlugs = new Set(categories.map((c) => c.slug));
  const portfolioCats = new Set(portfolio.categories.map((c) => c.slug));

  for (const [file, s] of Object.entries(services)) {
    if (s.slug !== file) errors.push(`services/${file}: slug "${s.slug}" != filename`);
    if (!catSlugs.has(s.category))
      errors.push(`services/${file}: category "${s.category}" not in categories.json`);
    for (const r of s.related)
      if (!services[r]) errors.push(`services/${file}: related "${r}" is not a service`);
  }
  for (const c of categories)
    for (const k of c.children)
      if (!services[k]) errors.push(`categories.json: ${c.slug} child "${k}" is not a service`);
  for (const [file, l] of Object.entries(locations)) {
    if (l.slug !== file) errors.push(`locations/${file}: slug "${l.slug}" != filename`);
    for (const p of l.popular)
      if (!services[p]) errors.push(`locations/${file}: popular "${p}" is not a service`);
    for (const n of l.nearby)
      if (!locations[n]) errors.push(`locations/${file}: nearby "${n}" is not a location`);
  }
  for (const item of portfolio.items)
    if (!portfolioCats.has(item.cat))
      errors.push(`portfolio.json: item ${item.id} cat "${item.cat}" unknown`);
  return errors;
}
