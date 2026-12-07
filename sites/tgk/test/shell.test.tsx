import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react';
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
    ...props
  }: ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} />
  ),
}));

const pathname = { current: '/' };
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));

import { SiteHeader } from '@/components/site-header';
import { SiteMain } from '@/components/site-main';
import { SiteFooter } from '@/components/site-footer';
import { siteConfig } from '@/site.config';
import { PHONE_DISPLAY, PHONE_TEL, BUSINESS_EMAIL } from '@/lib/contact-info';
import { getContentItems } from '@/lib/content';
import { orderTowns } from '@/lib/footer-towns';
import { BRAND_LOGOS, R2_ASSET_BASE } from '@/lib/assets';

// Golden reference: the approved prototype's homepage, parsed offline.
const PROTO_INDEX = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/index.html'
);
const proto = new DOMParser().parseFromString(readFileSync(PROTO_INDEX, 'utf8'), 'text/html');
const pHeader = proto.querySelector('header.site-header') as HTMLElement;
const pFooter = proto.querySelector('footer.site-footer') as HTMLElement;

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const texts = (root: ParentNode, sel: string) =>
  [...root.querySelectorAll(sel)].map((el) => norm(el.textContent));
/** Prototype page file -> site route. */
// The prototype HTML points at the prototype's R2 prefix; the site serves the same relative
// paths from the production prefix (R2_ASSET_BASE), so compare everything after the base.
const PROTO_ASSET_BASE =
  'https://pub-a159d5c51e44442897e06986a53dda1d.r2.dev/prototypes/2026-11-08_tgk-prototype/assets';
const rehome = (src: string | null | undefined) =>
  (src ?? '').replace(PROTO_ASSET_BASE, R2_ASSET_BASE);

const route = (href: string) =>
  href === 'index.html'
    ? '/'
    : href
        .replace(/^location-(.+)\.html$/, '/locations/$1')
        .replace(/\.html$/, '')
        .replace(/^(?!\/|https?:|tel:|mailto:)/, '/');

const INSTAGRAM = 'https://www.instagram.com/thegraphickings.co.uk/';
const FACEBOOK = 'https://www.facebook.com/Thegraphickings.co.uk';

function renderHeader() {
  return render(
    <SiteHeader
      siteName={siteConfig.business.name}
      navigation={siteConfig.navigation.main}
      phoneDisplay={PHONE_DISPLAY}
      phoneTel={PHONE_TEL}
      cta={siteConfig.cta.primary}
    />
  );
}

async function renderFooter() {
  const towns = orderTowns(siteConfig.serviceAreas, await getContentItems('locations'));
  const f = siteConfig.footer;
  return render(
    <SiteFooter
      phoneDisplay={PHONE_DISPLAY}
      phoneTel={PHONE_TEL}
      email={BUSINESS_EMAIL}
      addressLines={f.addressLines ?? []}
      hours={f.hours ?? []}
      quoteHref={siteConfig.cta.primary.href}
      towns={towns}
      instagram={siteConfig.business.socialMedia.instagram}
      facebook={siteConfig.business.socialMedia.facebook}
      kingsFamily={f.kingsFamily ?? []}
      copyright={f.copyright}
      disclaimer={f.disclaimer ?? ''}
      builtBy={f.builtBy}
    />
  );
}

describe('golden reference parsed', () => {
  it('prototype header and footer were found', () => {
    expect(pHeader).not.toBeNull();
    expect(pFooter).not.toBeNull();
    expect(pHeader.querySelectorAll('nav li a').length).toBe(5);
  });
});

describe('SiteHeader matches the prototype header', () => {
  it('nav labels and hrefs, in order', () => {
    const { container } = renderHeader();
    const want = [...pHeader.querySelectorAll('nav li a')].map((a) => [
      norm(a.textContent),
      route(a.getAttribute('href') ?? ''),
    ]);
    const have = [...container.querySelectorAll('nav li a')].map((a) => [
      norm(a.textContent),
      a.getAttribute('href'),
    ]);
    expect(want.length).toBe(5);
    expect(have).toEqual(want);
  });

  it('phone, CTA, logo and toggle', () => {
    const { container } = renderHeader();
    for (const sel of ['a.tel', 'a.btn']) {
      const p = pHeader.querySelector(sel) as HTMLAnchorElement;
      const h = container.querySelector(sel) as HTMLAnchorElement;
      expect(norm(h.textContent)).toBe(norm(p.textContent));
      expect(h.getAttribute('href')).toBe(route(p.getAttribute('href') ?? ''));
    }
    const pBrand = pHeader.querySelector('a.brand') as HTMLAnchorElement;
    const hBrand = container.querySelector('a.brand') as HTMLAnchorElement;
    expect(hBrand.getAttribute('aria-label')).toBe(pBrand.getAttribute('aria-label'));
    expect(hBrand.getAttribute('href')).toBe('/');
    const pImg = pBrand.querySelector('img') as HTMLImageElement;
    const hImg = hBrand.querySelector('img') as HTMLImageElement;
    expect(hImg.getAttribute('src')).toBe(rehome(pImg.getAttribute('src')));
    expect(hImg.getAttribute('alt')).toBe(pImg.getAttribute('alt'));
    const toggle = container.querySelector('button.nav-toggle') as HTMLButtonElement;
    expect(norm(toggle.textContent)).toBe(norm(pHeader.querySelector('.nav-toggle')?.textContent));
    expect(toggle.getAttribute('aria-controls')).toBe('site-nav');
  });

  it('menu toggles open/closed like app.js (click, Escape, following a link)', () => {
    const { container } = renderHeader();
    const toggle = container.querySelector('button.nav-toggle') as HTMLButtonElement;
    const nav = container.querySelector('#site-nav') as HTMLElement;
    expect(nav.classList.contains('open')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);
    expect(nav.classList.contains('open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toBe('Close');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(nav.classList.contains('open')).toBe(false);
    expect(toggle.textContent).toBe('Menu');
    expect(document.activeElement).toBe(toggle);

    fireEvent.click(toggle);
    fireEvent.click(within(nav).getByText('Services'));
    expect(nav.classList.contains('open')).toBe(false);
  });

  it('the nav is inside the header with no blur/transform utility on any ancestor', () => {
    const { container } = renderHeader();
    let el: HTMLElement | null = container.querySelector('#site-nav');
    while (el && el !== container) {
      expect(el.className).not.toMatch(/backdrop|blur|transform|translate/);
      el = el.parentElement;
    }
  });
});

describe('SiteFooter matches the prototype footer', () => {
  it('column headings', async () => {
    const { container } = await renderFooter();
    expect(texts(container, '.foot h2')).toEqual(texts(pFooter, '.foot h2'));
  });

  it('phone, email and address', async () => {
    const { container } = await renderFooter();
    for (const sel of ['a.f-phone', 'a.f-mail']) {
      const p = pFooter.querySelector(sel) as HTMLAnchorElement;
      const h = container.querySelector(sel) as HTMLAnchorElement;
      expect(norm(h.textContent)).toBe(norm(p.textContent));
      expect(h.getAttribute('href')).toBe(p.getAttribute('href'));
    }
    expect(norm(container.querySelector('address')?.textContent)).toBe(
      norm(pFooter.querySelector('address')?.textContent)
    );
    expect(container.querySelectorAll('address br').length).toBe(
      pFooter.querySelectorAll('address br').length
    );
  });

  it('opening hours and quote link', async () => {
    const { container } = await renderFooter();
    expect(texts(container, '.hours dt')).toEqual(texts(pFooter, '.hours dt'));
    expect(texts(container, '.hours dd')).toEqual(texts(pFooter, '.hours dd'));
    expect(texts(container, '.hours dt').length).toBe(3);
    const p = pFooter.querySelector('a.f-quote') as HTMLAnchorElement;
    const h = container.querySelector('a.f-quote') as HTMLAnchorElement;
    expect(norm(h.textContent)).toBe(norm(p.textContent));
    expect(h.getAttribute('href')).toBe(route(p.getAttribute('href') ?? ''));
  });

  it('all 19 towns in the prototype order, each linking to its location page', async () => {
    const { container } = await renderFooter();
    const want = texts(pFooter, '.f-towns a');
    expect(want.length).toBe(19);
    expect(texts(container, '.f-towns a')).toEqual(want);
    for (const a of container.querySelectorAll('.f-towns a')) {
      expect(a.getAttribute('href')).toMatch(/^\/locations\/[a-z-]+$/);
    }
    // the one town page the prototype homepage already linked keeps the same target
    const pEast = pFooter.querySelector('.f-towns a[href^="location-"]') as HTMLAnchorElement;
    const hEast = [...container.querySelectorAll('.f-towns a')].find(
      (a) => norm(a.textContent) === norm(pEast.textContent)
    );
    expect(hEast?.getAttribute('href')).toBe(route(pEast.getAttribute('href') ?? ''));
  });

  it('Instagram link', async () => {
    const { container } = await renderFooter();
    const ig = container.querySelector(`a[href="${INSTAGRAM}"]`);
    expect(ig).not.toBeNull();
    expect(norm(ig?.textContent)).toBe('Instagram');
  });

  it('Facebook link', async () => {
    const { container } = await renderFooter();
    const fb = container.querySelector(`a[href="${FACEBOOK}"]`);
    expect(fb).not.toBeNull();
    expect(norm(fb?.textContent)).toBe('Facebook');
  });

  it('Kings family row: heading, labels, hrefs and logos', async () => {
    const { container } = await renderFooter();
    expect(texts(container, '.kings-h')).toEqual(texts(pFooter, '.kings-h'));
    const pk = [...pFooter.querySelectorAll('.kings a')];
    const hk = [...container.querySelectorAll('.kings a')];
    expect(pk.length).toBe(3);
    expect(hk.length).toBe(3);
    pk.forEach((p, i) => {
      const h = hk[i];
      expect(norm(h.querySelector('span')?.textContent)).toBe(
        norm(p.querySelector('span')?.textContent)
      );
      expect(h.getAttribute('href')).toBe(route(p.getAttribute('href') ?? ''));
      expect(h.querySelector('img')?.getAttribute('src')).toBe(
        rehome(p.querySelector('img')?.getAttribute('src'))
      );
      expect(h.querySelector('img')?.getAttribute('alt')).toBe(
        p.querySelector('img')?.getAttribute('alt')
      );
      expect(h.classList.contains('is-current')).toBe(p.classList.contains('is-current'));
    });
    const tape = hk.find((a) => a.getAttribute('href')?.includes('thetapekings.co.uk'));
    const clothing = hk.find((a) => a.getAttribute('href')?.includes('theclothingkings.co.uk'));
    expect(tape?.getAttribute('href')).toBe('https://www.thetapekings.co.uk/');
    expect(clothing?.getAttribute('href')).toBe('https://www.theclothingkings.co.uk/');
  });

  it('logos come from the one R2 constant', () => {
    for (const logo of Object.values(BRAND_LOGOS)) {
      expect(logo.src).toMatch(
        /^https:\/\/pub-a159d5c51e44442897e06986a53dda1d\.r2\.dev\/tgk\/img\/brand\//
      );
    }
  });

  it('legal row, DCS credit and the AI-imagery disclaimer', async () => {
    const { container } = await renderFooter();
    const legal = texts(container, '.legal span');
    // The prototype reads "... Formerly Mad Graphics."; the client asked for that reference to go
    // (December 2026), so the only difference allowed is that sentence becoming "All rights reserved."
    expect(legal[0]).toBe(
      norm(pFooter.querySelector('.legal span')?.textContent).replace(
        'Formerly Mad Graphics.',
        'All rights reserved.'
      )
    );
    expect(legal[1]).toBe('This site uses AI-generated imagery.');
    // Privacy and cookie policy links sit in their own <nav> so the two spans keep their places.
    const legalLinks = [...container.querySelectorAll('.legal nav.legal-links a')].map((a) => [
      norm(a.textContent),
      a.getAttribute('href'),
    ]);
    expect(legalLinks).toEqual([
      ['Privacy policy', '/privacy-policy'],
      ['Cookie policy', '/cookie-policy'],
    ]);
    expect(norm(container.querySelector('.credit')?.textContent)).toBe(
      norm(pFooter.querySelector('.credit')?.textContent)
    );
    const credit = container.querySelector('.credit a') as HTMLAnchorElement;
    expect(credit.getAttribute('href')).toBe(
      pFooter.querySelector('.credit a')?.getAttribute('href')
    );
    expect(credit.getAttribute('href')).toBe('https://www.digitalconsultingservices.co.uk');
    // Built from parts so this guard does not itself trip the repo-wide literal grep.
    const mockupTag = new RegExp(['Illustrative', 'mock-up'].join(' '));
    expect(container.textContent).not.toMatch(mockupTag);
    expect(container.textContent).not.toMatch(/Prototype\./);
  });
});

describe('SiteMain', () => {
  it('marks only the homepage main as tgk-home (keeps inner.css off it, as in the prototype)', () => {
    pathname.current = '/';
    const home = render(<SiteMain>x</SiteMain>);
    const main = home.container.querySelector('main#main') as HTMLElement;
    expect(main.className).toBe('tgk-home');
    home.unmount();
    pathname.current = '/services';
    const inner = render(<SiteMain>x</SiteMain>);
    expect((inner.container.querySelector('main#main') as HTMLElement).className).toBe('');
  });
});
