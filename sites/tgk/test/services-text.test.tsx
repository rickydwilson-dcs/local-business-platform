import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { readFileSync, readdirSync } from 'node:fs';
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

import ServicesPageRoute from '@/app/services/page';
import ServicePageRoute, {
  generateStaticParams,
  generateMetadata,
} from '@/app/services/[slug]/page';

const PROTO = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
);
const parseProto = (file: string) =>
  new DOMParser().parseFromString(readFileSync(path.join(PROTO, file), 'utf8'), 'text/html');

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const texts = (root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll(sel)).map((e) => norm(e.textContent));

const contentSlugs = readdirSync(path.join(__dirname, '../content/services'))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace(/\.mdx$/, ''));
const locationSlugs = readdirSync(path.join(__dirname, '../content/locations'))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace(/\.mdx$/, ''));

/** Internal hrefs of rendered output must be a real route or a same-page anchor. */
function checkHrefs(root: ParentNode) {
  const bad: string[] = [];
  for (const a of Array.from(root.querySelectorAll('a[href]'))) {
    const href = a.getAttribute('href') as string;
    if (/^(https?:|tel:|mailto:|#)/.test(href)) continue;
    const m = href.match(/^\/services\/([^/]+)$/);
    const l = href.match(/^\/locations\/([^/]+)$/);
    const ok =
      (m && contentSlugs.includes(m[1])) ||
      (l && locationSlugs.includes(l[1])) ||
      ['/', '/services', '/contact', '/locations', '/about'].includes(href);
    if (!ok) bad.push(href);
  }
  return bad;
}

const protoHref = (h: string) =>
  h
    .replace(/^service-(.+)\.html$/, '/services/$1')
    .replace('contact.html', '/contact')
    .replace('services.html', '/services')
    .replace('index.html', '/');

async function renderDetail(slug: string) {
  const ui = await ServicePageRoute({ params: Promise.resolve({ slug }) });
  return render(<>{ui}</>).container;
}

describe('services: generateStaticParams', () => {
  it('yields exactly the 40 service slugs', async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(40);
    expect(params.map((p) => p.slug).sort()).toEqual([...contentSlugs].sort());
  });
});

describe.each([
  ['van-graphics', 'service-van-graphics.html'],
  ['vehicle-graphics', 'service-vehicle-graphics.html'],
  ['safety-signs', 'service-safety-signs.html'],
])('service page %s matches the prototype text', (slug, file) => {
  const proto = parseProto(file);
  const pMain = proto.querySelector('main') as HTMLElement;

  it('headline, label, lead, intro and section headings', async () => {
    const c = await renderDetail(slug);
    expect(norm(c.querySelector('h1')?.textContent)).toBe(
      norm(pMain.querySelector('h1')?.textContent)
    );
    expect(texts(c, '.sd-hero .label, .sd-hero .lead, .sd-intro .lead')).toEqual(
      texts(pMain, '.sd-hero .label, .sd-hero .lead, .sd-intro .lead')
    );
    expect(texts(c, 'h2')).toEqual(texts(pMain, 'h2'));
  });

  it('lists, steps, FAQs, cards and no-wraps note', async () => {
    const c = await renderDetail(slug);
    for (const sel of [
      '.ticks li',
      '.steps li',
      '.faqs summary',
      '.faqs p',
      '.rel a span',
      '.nowrap-note',
      '.crumbs',
    ]) {
      expect(texts(c, sel), sel).toEqual(texts(pMain, sel));
    }
  });

  it('internal links match the prototype and resolve', async () => {
    const c = await renderDetail(slug);
    const mine = Array.from(c.querySelectorAll('main a[href], a[href]')).map((a) =>
      a.getAttribute('href')
    );
    const theirs = Array.from(pMain.querySelectorAll('a[href]')).map((a) =>
      protoHref(a.getAttribute('href') as string)
    );
    expect(mine).toEqual(theirs);
    expect(checkHrefs(c)).toEqual([]);
  });

  it('has no illustrative mock-up text', async () => {
    const c = await renderDetail(slug);
    expect(c.textContent).not.toMatch(/illustrative mock-up/i);
    expect(c.innerHTML).not.toMatch(/illustrative mock-up/i);
  });
});

describe('van-graphics: no full wraps', () => {
  it('shows the note on vehicle graphics only', async () => {
    expect((await renderDetail('van-graphics')).querySelector('.nowrap-note')).not.toBeNull();
    expect((await renderDetail('safety-signs')).querySelector('.nowrap-note')).toBeNull();
  });
});

describe('services hub', () => {
  it('matches the prototype headings, bands and resolves every link', async () => {
    const proto = parseProto('services.html');
    const pMain = proto.querySelector('main') as HTMLElement;
    const ui = await ServicesPageRoute();
    const c = render(<>{ui}</>).container;
    expect(texts(c, 'h1, .hero-copy-in .lead, .jump a')).toEqual(
      texts(pMain, 'h1, .hero-copy-in .lead, .jump a')
    );
    expect(texts(c, 'h2')).toEqual(texts(pMain, 'h2'));
    expect(texts(c, '.cat-body > p, .subs a')).toEqual(texts(pMain, '.cat-body > p, .subs a'));
    expect(texts(c, '.note-band')).toEqual(texts(pMain, '.note-band'));
    expect(c.querySelectorAll('.subs a')).toHaveLength(40);
    expect(checkHrefs(c)).toEqual([]);
    expect(c.innerHTML).not.toMatch(/illustrative mock-up/i);
  });
});

describe('metadata', () => {
  it('uses frontmatter title/description, canonical, and no noindex', async () => {
    const m = await generateMetadata({ params: Promise.resolve({ slug: 'van-graphics' }) });
    expect(m.title).toBe('Van graphics');
    expect(String(m.description).length).toBeGreaterThan(100);
    expect(m.alternates?.canonical).toMatch(/\/services\/van-graphics$/);
    expect(m.robots).toBeUndefined();
  });
});
