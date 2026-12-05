import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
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
  // Only the selector's warm-up uses this. The real one returns the optimiser's srcSet.
  getImageProps: (props: { src: string; sizes?: string }) => ({
    props: { src: props.src, sizes: props.sizes, srcSet: `${props.src} 1800w` },
  }),
}));

import HomePageRoute, { metadata } from '@/app/page';

const PROTO = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/index.html'
);
const proto = new DOMParser().parseFromString(readFileSync(PROTO, 'utf8'), 'text/html');

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const texts = (root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll(sel)).map((e) => norm(e.textContent));

/** Textual equivalent of a heading with <br>: prototype and page both collapse to one string. */
const SELECTORS = [
  'h1',
  '.hero .label',
  '.hero .cta a',
  '.ticket li',
  '.services h2',
  '.cards h3',
  '.cards .cap p',
  '.cards .cap .n',
  '.card--note p',
  '.card--note a',
  '.where h2',
  '.uc-tabs button',
  '.uc-h',
  '.uc-kit li',
  '.uc-kit .btn',
  '.areas h2',
  '.areas .lead',
  '.more-link',
  '.towns a',
  '.not-covered',
  '.quote h2',
  '.quote .acts a',
];

describe('home page text matches the prototype index.html', () => {
  const renderHome = () => render(<HomePageRoute />).container;

  it.each(SELECTORS)('%s', (sel) => {
    const container = renderHome();
    const expected = texts(proto.querySelector('main')!, sel);
    expect(expected.length).toBeGreaterThan(0);
    expect(texts(container, sel)).toEqual(expected);
  });

  it('has the same section structure as the prototype', () => {
    const container = renderHome();
    const ids = (r: ParentNode) =>
      Array.from(r.querySelectorAll('section')).map((s) => s.className + '#' + s.id);
    expect(ids(container)).toEqual(ids(proto.querySelector('main')!));
  });

  it('has no mock-up text and one h1', () => {
    const container = renderHome();
    expect(container.textContent).not.toMatch(/Illustrative mock-up/i);
    expect(container.querySelectorAll('img[alt*="Illustrative" i]').length).toBe(0);
    expect(container.querySelector('.tag')).toBeNull();
    expect(container.querySelectorAll('h1').length).toBe(1);
    expect(container.querySelector('main')).toBeNull();
  });

  it('uses real internal routes', () => {
    const container = renderHome();
    const hrefs = Array.from(container.querySelectorAll('a'))
      .map((a) => a.getAttribute('href')!)
      .filter((h) => h.startsWith('/'));
    expect(hrefs.length).toBe(30);
    for (const h of hrefs)
      expect(h).toMatch(/^\/(services|locations|contact|about|portfolio)?(\/[a-z0-9-]+)?(#c\d)?$/);
    expect(hrefs).toContain('/locations/st-leonards-on-sea');
    expect(hrefs).toContain('/locations/bexhill-on-sea');
  });

  it('gives every R2 photo a sizes attribute so the browser can pick a small candidate', () => {
    const container = renderHome();
    const photos = Array.from(container.querySelectorAll<HTMLImageElement>('img')).filter((i) =>
      /\.jpg$/.test(i.getAttribute('src') ?? '')
    );
    // hero, 7 service cards, selector photo
    expect(photos.length).toBe(9);
    for (const img of photos) {
      expect(img.getAttribute('sizes'), img.getAttribute('src') ?? '').toBeTruthy();
    }
  });

  it('does not preload the selector photos with <link rel="preload">', () => {
    // Three of the four are only shown after a click, and Chrome warns in the console about every
    // preloaded image that is not used within a few seconds of load. They are warmed with
    // `new Image()` after the window loads instead, as the prototype's app.js did.
    const container = renderHome();
    expect(container.querySelectorAll('link[rel="preload"]').length).toBe(0);
    expect(document.head.querySelectorAll('link[rel="preload"][as="image"]').length).toBe(0);
  });

  it('references all four selector photos in markup and switches panel on click', () => {
    const container = renderHome();
    const protoSrcs = Array.from(proto.querySelectorAll('.uc-tabs button')).map((b) =>
      b.getAttribute('data-src')!.split('/').pop()
    );
    const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('.uc-tabs button'));
    expect(tabs.map((t) => t.dataset.src!.split('/').pop())).toEqual(protoSrcs);
    expect(tabs[0].dataset.src).toMatch(
      /^https:\/\/pub-a159d5c51e44442897e06986a53dda1d\.r2\.dev\//
    );

    fireEvent.click(tabs[1]);
    expect(norm(container.querySelector('.uc-h')!.textContent)).toBe(
      'Be seen before the scaffolding comes down'
    );
    expect(container.querySelector('.uc-pic img')!.getAttribute('src')).toBe(tabs[1].dataset.src);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
  });
});

describe('home metadata', () => {
  it('title and description equal the prototype head, canonical /, no noindex', () => {
    expect((metadata.title as { absolute: string }).absolute).toBe(norm(proto.title));
    expect(metadata.description).toBe(
      proto.querySelector('meta[name="description"]')!.getAttribute('content')
    );
    expect(String(metadata.alternates?.canonical)).toMatch(/\/$/);
    expect(metadata.robots).toBeUndefined();
  });
});
