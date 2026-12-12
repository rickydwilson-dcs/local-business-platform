// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import {
  ServiceFrontmatterSchema,
  LocationFrontmatterSchema,
  CategorySchema,
  PortfolioSchema,
  IMAGE_KEYS,
  collectStrings,
  checkReferences,
  type ServiceFrontmatter,
  type LocationFrontmatter,
} from '@/lib/content-schemas';

const PROTO = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
);
const PROTO_CONTENT = path.join(PROTO, 'content');
const SITE_CONTENT = path.resolve(__dirname, '../content');

const slugs = (dir: string) =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''))
    .sort();

const original = (kind: string, slug: string) => {
  const raw = fs.readFileSync(path.join(PROTO_CONTENT, kind, `${slug}.mdx`), 'utf-8');
  return JSON.parse(raw.split('---')[1]) as Record<string, unknown>;
};
const converted = (kind: string, slug: string) =>
  matter(fs.readFileSync(path.join(SITE_CONTENT, kind, `${slug}.mdx`), 'utf-8'));

/** The single declared difference: leading "Illustrative mock-up: " removed, rest capitalised. */
const expectedAlt = (alt: string) => {
  const rest = alt.replace(/^Illustrative mock-up: /, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

const serviceSlugs = slugs(path.join(PROTO_CONTENT, 'services'));
const locationSlugs = slugs(path.join(PROTO_CONTENT, 'locations'));

describe('TGK content round-trip against prototype', () => {
  it('has 40 services and 19 locations in the site and the prototype', () => {
    expect(serviceSlugs).toHaveLength(40);
    expect(locationSlugs).toHaveLength(19);
    expect(slugs(path.join(SITE_CONTENT, 'services'))).toEqual(serviceSlugs);
    expect(slugs(path.join(SITE_CONTENT, 'locations'))).toEqual(locationSlugs);
  });

  it.each(serviceSlugs)('service %s equals prototype except imageAlt', (slug) => {
    const orig = original('services', slug);
    const got = converted('services', slug);
    expect(got.content.trim()).toBe('');
    expect(got.data).toEqual({ ...orig, imageAlt: expectedAlt(orig.imageAlt as string) });
    expect(() => ServiceFrontmatterSchema.parse(got.data)).not.toThrow();
  });

  it.each(locationSlugs)('location %s equals prototype except imageAlt', (slug) => {
    const orig = original('locations', slug);
    const got = converted('locations', slug);
    expect(got.content.trim()).toBe('');
    expect(got.data).toEqual({ ...orig, imageAlt: expectedAlt(orig.imageAlt as string) });
    expect(() => LocationFrontmatterSchema.parse(got.data)).not.toThrow();
  });

  // Photos showing Mad Graphics / Mad Group branding, removed at the client's request (December 2026).
  const REMOVED_PORTFOLIO_IDS = ['Bz3b-pqhWHw', 'BJnMjNuAU0P', 'BUKWnbuF9__'];

  it('copies categories.json, portfolio.json and captions unchanged bar the removed photos', () => {
    const read = (dir: string, f: string) => fs.readFileSync(path.join(dir, f), 'utf-8');
    expect(JSON.parse(read(SITE_CONTENT, 'categories.json'))).toEqual(
      JSON.parse(read(PROTO_CONTENT, 'categories.json'))
    );
    const proto = JSON.parse(read(PROTO_CONTENT, 'portfolio.json'));
    proto.items = proto.items.filter((i: { id: string }) => !REMOVED_PORTFOLIO_IDS.includes(i.id));
    expect(JSON.parse(read(SITE_CONTENT, 'portfolio.json'))).toEqual(proto);
    const protoTsv = read(PROTO_CONTENT, 'portfolio-captions.tsv')
      .split('\n')
      .filter((l) => !REMOVED_PORTFOLIO_IDS.includes(l.split('\t')[0]))
      .join('\n');
    expect(read(SITE_CONTENT, 'portfolio-captions.tsv')).toBe(protoTsv);
  });

  it('resolves every category, child, related, popular, nearby and portfolio reference', () => {
    const services = Object.fromEntries(
      serviceSlugs.map((s) => [s, ServiceFrontmatterSchema.parse(converted('services', s).data)])
    ) as Record<string, ServiceFrontmatter>;
    const locations = Object.fromEntries(
      locationSlugs.map((s) => [s, LocationFrontmatterSchema.parse(converted('locations', s).data)])
    ) as Record<string, LocationFrontmatter>;
    const categories = CategorySchema.array().parse(
      JSON.parse(fs.readFileSync(path.join(SITE_CONTENT, 'categories.json'), 'utf-8'))
    );
    const portfolio = PortfolioSchema.parse(
      JSON.parse(fs.readFileSync(path.join(SITE_CONTENT, 'portfolio.json'), 'utf-8'))
    );
    expect(checkReferences({ services, locations, categories, portfolio })).toEqual([]);
  });

  it('resolves every image key against the prototype image map (assets/img/web/<key>.jpg)', () => {
    // The prototype's image files are gitignored (they live in R2), so read the tracked
    // manifest of what was uploaded rather than the local folder, which CI does not have.
    const manifest = JSON.parse(
      fs.readFileSync(path.join(PROTO, '../assets-manifest.json'), 'utf8')
    ) as { assets: { relativePath: string }[] };
    const files = manifest.assets
      .map((a) => /^assets\/img\/web\/([^/]+)\.jpg$/.exec(a.relativePath)?.[1])
      .filter((k): k is string => Boolean(k))
      .sort();
    expect(files.length).toBeGreaterThan(0);
    expect([...IMAGE_KEYS].sort()).toEqual(files);
    const used = new Set<string>();
    for (const s of serviceSlugs) used.add(converted('services', s).data.image);
    for (const s of locationSlugs) used.add(converted('locations', s).data.image);
    for (const k of used) expect(files).toContain(k);
  });

  it('contains no "Illustrative mock-up" string anywhere in site content', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (fs.readFileSync(p, 'utf-8').includes('Illustrative mock-up')) offenders.push(p);
      }
    };
    walk(SITE_CONTENT);
    expect(offenders).toEqual([]);
    const strings = collectStrings(serviceSlugs.map((s) => converted('services', s).data));
    expect(strings.some((s) => s.includes('Illustrative mock-up'))).toBe(false);
  });
});
