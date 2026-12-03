import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { readFileSync } from 'node:fs';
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

import AboutPage from '@/app/about/page';
import PortfolioPage from '@/app/portfolio/page';

// Golden reference: the approved prototype, parsed offline.
const PROTO = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
);

function protoMain(file: string): Document {
  const html = readFileSync(path.join(PROTO, file), 'utf8');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
  return new DOMParser().parseFromString(`<body>${main}</body>`, 'text/html');
}

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** Text of each matching element, in order, with the per-image tags the build dropped removed. */
function texts(root: ParentNode, selector: string): string[] {
  return Array.from(root.querySelectorAll(selector)).map((el) => norm(el.textContent));
}

describe('About page text equals the prototype', () => {
  const proto = protoMain('about.html');
  let container: HTMLElement;
  beforeEach(() => {
    container = render(<AboutPage />).container;
  });

  it.each([
    ['h1', 'h1'],
    ['lead paragraphs', '.lead'],
    ['section headings', 'h2'],
    ['pillar headings', '.pillars h3'],
    ['pillar copy', '.pillars p'],
    ['Kings cards', '.k-cards .k'],
    ['buttons and phone', '.btn, .phone'],
  ])('%s', (_label, selector) => {
    const expected = texts(proto, selector);
    expect(expected.length).toBeGreaterThan(0);
    expect(texts(container, selector)).toEqual(expected);
  });

  it('drops the illustrative mock-up tag', () => {
    expect(container.querySelector('.tag')).toBeNull();
    expect(container.textContent).not.toMatch(/illustrative mock-up/i);
  });

  it('does not render its own <main>', () => {
    expect(container.querySelector('main')).toBeNull();
  });
});

describe('Portfolio page text equals the prototype', () => {
  const proto = protoMain('portfolio.html');
  let container: HTMLElement;
  beforeEach(() => {
    container = render(<PortfolioPage />).container;
  });

  it('heading and filter chips', () => {
    expect(texts(container, 'h1')).toEqual(texts(proto, 'h1'));
    expect(texts(container, '.pf-chip')).toEqual(texts(proto, '.pf-chip'));
  });

  it('every tile caption, in order', () => {
    const expected = texts(proto, '.pf-cap');
    expect(expected).toHaveLength(80);
    expect(texts(container, '.pf-cap')).toEqual(expected);
  });

  it('every tile alt text, in order', () => {
    const alts = (root: ParentNode) =>
      Array.from(root.querySelectorAll('.pf-grid img')).map((i) => i.getAttribute('alt'));
    expect(alts(container)).toEqual(alts(proto));
  });

  it('tile categories and image file ids match', () => {
    const rows = (root: ParentNode) =>
      Array.from(root.querySelectorAll('.pf-grid li')).map((li) => [
        li.getAttribute('data-cat'),
        li.querySelector('a')?.getAttribute('href')?.split('/').pop(),
      ]);
    expect(rows(container)).toEqual(rows(proto));
  });

  it('captions match the captions TSV', () => {
    const tsv = new Map(
      readFileSync(path.resolve(__dirname, '../content/portfolio-captions.tsv'), 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((l) => {
          const [id, caption, alt] = l.split('\t');
          return [id, { caption, alt }] as const;
        })
    );
    const tiles = Array.from(container.querySelectorAll('.pf-grid li'));
    let matched = 0;
    for (const li of tiles) {
      const id = li
        .querySelector('a')
        ?.getAttribute('href')
        ?.split('/')
        .pop()
        ?.replace('.webp', '');
      const row = tsv.get(id ?? '');
      // The TSV is a superset source: 4 of the 80 tiles (added after it was written) have no row.
      if (!row) continue;
      matched += 1;
      expect(norm(li.querySelector('.pf-cap')?.textContent)).toBe(row.caption);
      expect(li.querySelector('img')?.getAttribute('alt')).toBe(row.alt);
    }
    expect(matched).toBe(76);
  });

  it('does not render its own <main>', () => {
    expect(container.querySelector('main')).toBeNull();
  });
});
