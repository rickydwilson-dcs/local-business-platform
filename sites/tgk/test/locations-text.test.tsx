import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next/image', () => ({
  default: ({
    unoptimized: _u,
    priority: _p,
    ...props
  }: ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean; priority?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} />
  ),
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

import LocationsIndexRoute from '@/app/locations/page';
import LocationRoute, { generateStaticParams, generateMetadata } from '@/app/locations/[slug]/page';

const PROTO_DIR = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
);
const parse = (file: string) =>
  new DOMParser().parseFromString(readFileSync(path.join(PROTO_DIR, file), 'utf8'), 'text/html');

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const texts = (root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll(sel)).map((e) => norm(e.textContent));

const contentSlugs = (dir: string) =>
  readdirSync(path.resolve(__dirname, '../content', dir))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''));
const LOCATION_SLUGS = contentSlugs('locations');
const SERVICE_SLUGS = contentSlugs('services');

const validRoutes = new Set<string>([
  '/',
  '/contact',
  '/services',
  '/locations',
  ...LOCATION_SLUGS.map((s) => `/locations/${s}`),
  ...SERVICE_SLUGS.map((s) => `/services/${s}`),
]);

async function renderDetail(slug: string) {
  const ui = await LocationRoute({ params: Promise.resolve({ slug }) });
  return render(ui).container;
}
async function renderIndex() {
  const ui = await LocationsIndexRoute();
  return render(ui).container;
}

function internalHrefs(root: ParentNode): string[] {
  return Array.from(root.querySelectorAll('a[href]'))
    .map((a) => a.getAttribute('href') as string)
    .filter((h) => h.startsWith('/'));
}

const DETAIL_SELECTORS = [
  '.crumbs',
  '.loc-hero .label',
  'h1',
  '.loc-hero .lead',
  '.loc-hero .cta a',
  '.sd-rel h2',
  '.rel a span',
  '.loc-local h2',
  '.loc-local .lead',
  '.towns a',
  '.not-covered',
  '.sd-faq h2',
  '.sd-faq .lead',
  '.faqs summary',
  '.faqs p',
  '.quote h2',
  '.quote .acts a',
];

describe('Eastbourne page text matches the prototype', () => {
  const proto = parse('location-eastbourne.html').querySelector('main')!;

  it.each(DETAIL_SELECTORS)('%s', async (sel) => {
    const container = await renderDetail('eastbourne');
    const expected = texts(proto, sel);
    expect(expected.length).toBeGreaterThan(0);
    expect(texts(container, sel)).toEqual(expected);
  });

  it('has the same section structure and link targets as the prototype', async () => {
    const container = await renderDetail('eastbourne');
    const ids = (r: ParentNode) =>
      Array.from(r.querySelectorAll('section')).map((s) => s.className + '#' + s.id);
    expect(ids(container)).toEqual(ids(proto));
    const slugOf = (h: string) =>
      h
        .replace(/^\/(services|locations)\//, '')
        .replace(/^(service|location)-/, '')
        .replace(/\.html$/, '');
    const protoLinks = Array.from(proto.querySelectorAll('.rel a, .towns a')).map((a) =>
      slugOf(a.getAttribute('href')!)
    );
    const ours = Array.from(container.querySelectorAll('.rel a, .towns a')).map((a) =>
      slugOf(a.getAttribute('href')!)
    );
    expect(ours).toEqual(protoLinks);
  });

  it('renders no mock-up copy and no own <main>', async () => {
    const container = await renderDetail('eastbourne');
    expect(container.textContent).not.toMatch(/illustrative mock-up/i);
    expect(container.querySelector('main')).toBeNull();
    expect(container.querySelectorAll('.faqs details[open]')).toHaveLength(1);
  });

  it('metadata comes from frontmatter, is canonical and indexable', async () => {
    const md = await generateMetadata({ params: Promise.resolve({ slug: 'eastbourne' }) });
    const protoDoc = parse('location-eastbourne.html');
    expect(md.title).toBe('Eastbourne');
    expect(md.description).toBe(
      protoDoc.querySelector('meta[name="description"]')!.getAttribute('content')
    );
    expect(md.alternates?.canonical).toBe('https://www.thegraphickings.co.uk/locations/eastbourne');
    expect(md.robots).toBeUndefined();
  });
});

describe('areas index text matches the prototype', () => {
  const proto = parse('locations.html').querySelector('main')!;
  const SELECTORS = [
    '.crumbs',
    'h1',
    '.hero-copy-in .label',
    '.hero-copy-in .lead',
    '.not-covered',
    '.lx-base',
    '.lx-towns a',
    '.quote h2',
    '.quote .acts a',
  ];

  it.each(SELECTORS)('%s', async (sel) => {
    const container = await renderIndex();
    const expected = texts(proto, sel);
    expect(expected.length).toBeGreaterThan(0);
    expect(texts(container, sel)).toEqual(expected);
  });

  it('marks Polegate as the base', async () => {
    const container = await renderIndex();
    const base = container.querySelectorAll('.lx-towns a.base');
    expect(base).toHaveLength(1);
    expect(base[0].getAttribute('href')).toBe('/locations/polegate');
  });
});

describe('routing', () => {
  it('generateStaticParams yields exactly the 19 location slugs', async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(19);
    expect(params.map((p) => p.slug).sort()).toEqual([...LOCATION_SLUGS].sort());
  });

  it('every internal href on the index and a detail page resolves to a real route', async () => {
    for (const container of [await renderIndex(), await renderDetail('eastbourne')]) {
      const hrefs = internalHrefs(container);
      expect(hrefs.length).toBeGreaterThan(5);
      for (const h of hrefs) expect(validRoutes, `unresolved href ${h}`).toContain(h);
    }
  });

  it('every one of the 19 detail pages renders with resolvable links', async () => {
    for (const slug of LOCATION_SLUGS) {
      const container = await renderDetail(slug);
      expect(container.querySelector('h1')).not.toBeNull();
      for (const h of internalHrefs(container))
        expect(validRoutes, `${slug}: unresolved href ${h}`).toContain(h);
    }
  });
});
