import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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
  usePathname: () => '/',
}));

import sitemap from '../app/sitemap';
import servicesSitemap from '../app/services/sitemap';
import locationsSitemap from '../app/locations/sitemap';
import robots from '../app/robots';
import { GET as sitemapIndexGET } from '../app/sitemap-index.xml/route';
import nextConfig from '../next.config';
import ServicePageRoute from '../app/services/[slug]/page';
import LocationPageRoute from '../app/locations/[slug]/page';
import ContactPage from '../app/contact/page';
import { STATIC_PAGES } from '../lib/sitemap-pages';
import { getSiteLocalBusinessSchema } from '../lib/schema';
import { absUrl } from '../lib/site';
import { siteConfig } from '../site.config';

const SITE = path.resolve(__dirname, '..');
const ORIGIN = 'https://www.thegraphickings.co.uk';

const mdxSlugs = (dir: string) =>
  readdirSync(path.join(SITE, 'content', dir))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''));

function jsonLd(container: HTMLElement): Array<Record<string, unknown>> {
  return Array.from(container.querySelectorAll('script[type="application/ld+json"]')).flatMap(
    (el) => {
      const parsed = JSON.parse(el.textContent ?? '') as unknown;
      return (Array.isArray(parsed) ? parsed : [parsed]) as Array<Record<string, unknown>>;
    }
  );
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.next' || name === 'test') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

afterEach(() => vi.unstubAllEnvs());

describe('sitemap', () => {
  it('lists 1 home + 7 static + 40 service + 19 location URLs, each once', async () => {
    const urls = [...sitemap(), ...(await servicesSitemap()), ...(await locationsSitemap())].map(
      (e) => e.url
    );

    expect(STATIC_PAGES).toHaveLength(8); // home + 7 static pages
    expect(sitemap()).toHaveLength(8);
    expect(await servicesSitemap()).toHaveLength(40);
    expect(await locationsSitemap()).toHaveLength(19);
    expect(urls).toHaveLength(67);
    expect(new Set(urls).size).toBe(67);
    for (const u of urls) expect(u.startsWith(`${ORIGIN}/`) || u === `${ORIGIN}/`).toBe(true);
  });

  it('maps every URL to a real route and a real content file', async () => {
    const urls = [...sitemap(), ...(await servicesSitemap()), ...(await locationsSitemap())].map(
      (e) => new URL(e.url).pathname
    );

    const services = new Set(mdxSlugs('services'));
    const locations = new Set(mdxSlugs('locations'));
    for (const p of urls) {
      if (p === '/') {
        expect(existsSync(path.join(SITE, 'app/page.tsx'))).toBe(true);
      } else if (p.startsWith('/services/')) {
        expect(services.has(p.slice('/services/'.length)), p).toBe(true);
        expect(existsSync(path.join(SITE, 'app/services/[slug]/page.tsx'))).toBe(true);
      } else if (p.startsWith('/locations/')) {
        expect(locations.has(p.slice('/locations/'.length)), p).toBe(true);
        expect(existsSync(path.join(SITE, 'app/locations/[slug]/page.tsx'))).toBe(true);
      } else {
        expect(existsSync(path.join(SITE, 'app', p, 'page.tsx')), p).toBe(true);
      }
    }
  });

  it('has no entries for removed routes (reviews, blog, projects)', async () => {
    const urls = [...sitemap(), ...(await servicesSitemap()), ...(await locationsSitemap())].map(
      (e) => e.url
    );
    expect(urls.filter((u) => /\/(reviews|blog|projects)(\/|$)/.test(u))).toEqual([]);
  });

  it('sitemap index lists exactly the three live sitemaps on the canonical origin', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    const xml = await (await sitemapIndexGET()).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([
      `${ORIGIN}/sitemap.xml`,
      `${ORIGIN}/services/sitemap.xml`,
      `${ORIGIN}/locations/sitemap.xml`,
    ]);
    expect(existsSync(path.join(SITE, 'app/blog'))).toBe(false);
    expect(existsSync(path.join(SITE, 'app/projects'))).toBe(false);
    expect(existsSync(path.join(SITE, 'app/reviews'))).toBe(false);
  });
});

describe('robots and indexability', () => {
  it('production robots allows everything and references the sitemap index', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules).toHaveLength(1);
    expect(rules[0].userAgent).toBe('*');
    expect(rules[0].allow).toBe('/');
    expect(rules[0].disallow).not.toContain('/');
    expect(r.sitemap).toBe(`${ORIGIN}/sitemap-index.xml`);
  });

  it('carries no noindex anywhere: no X-Robots-Tag, no robots metadata, no meta robots tag', async () => {
    const groups = await (
      nextConfig as unknown as {
        headers: () => Promise<Array<{ headers: Array<{ key: string; value: string }> }>>;
      }
    ).headers();
    for (const g of groups) {
      for (const h of g.headers) {
        expect(h.key.toLowerCase()).not.toBe('x-robots-tag');
        expect(h.value.toLowerCase()).not.toContain('noindex');
      }
    }

    const vercelJson = readFileSync(path.join(SITE, 'vercel.json'), 'utf8').toLowerCase();
    expect(vercelJson).not.toContain('robots');
    expect(vercelJson).not.toContain('noindex');

    const sources = walk(path.join(SITE, 'app')).filter((f) => /\.(tsx?|mdx)$/.test(f));
    sources.push(path.join(SITE, 'proxy.ts'));
    for (const f of sources) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/noindex/i);
      expect(src, f).not.toMatch(/x-robots-tag/i);
      // metadata `robots:` key (app/robots.ts is the robots.txt route, not metadata).
      if (!f.endsWith(path.join('app', 'robots.ts'))) expect(src, f).not.toMatch(/\brobots\s*:/);
    }
  });
});

describe('LocalBusiness JSON-LD', () => {
  const ld = getSiteLocalBusinessSchema();

  it('is a valid LocalBusiness with the real contact details', () => {
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('LocalBusiness');
    expect(ld['@id']).toBe(`${ORIGIN}/#organization`);
    expect(ld.name).toBe('The Graphic Kings');
    expect(ld.url).toBe(`${ORIGIN}/`);
    expect(ld.telephone).toBe('+441323589700');
    expect(ld.email).toBe('office@thegraphickings.co.uk');
    expect(ld.address).toMatchObject({
      '@type': 'PostalAddress',
      streetAddress: 'Unit H2 Chaucer Business Park, Dittons Road',
      addressLocality: 'Polegate',
      addressRegion: 'East Sussex',
      postalCode: 'BN26',
      addressCountry: 'GB',
    });
    expect(ld.sameAs).toEqual([
      'https://www.instagram.com/thegraphickings.co.uk/',
      'https://www.facebook.com/Thegraphickings.co.uk',
    ]);
    expect(ld.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '17:00',
      },
    ]);
  });

  it('points logo and image at real hosted assets, not the generator default', () => {
    expect(String(ld.logo)).toMatch(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/.+tgk-logo\.svg$/);
    expect(String(ld.image)).toMatch(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/.+\.jpg$/);
    expect(String(ld.logo)).not.toContain('/static/logo.png');
  });

  it('invents no ratings or reviews and matches siteConfig', () => {
    expect(ld).not.toHaveProperty('aggregateRating');
    expect(ld).not.toHaveProperty('review');
    expect(ld.email).toBe(siteConfig.business.email);
    expect(absUrl('/x')).toBe(`${ORIGIN}/x`);
  });
});

describe('page-level structured data', () => {
  it('service page emits Service + FAQPage + BreadcrumbList from frontmatter', async () => {
    const slug = 'banners';
    const { container } = render(await ServicePageRoute({ params: Promise.resolve({ slug }) }));
    const blocks = jsonLd(container);
    const types = blocks.map((b) => b['@type']);
    expect(types).toEqual(['Service', 'FAQPage', 'BreadcrumbList']);

    const faq = blocks[1] as { mainEntity: Array<{ name: string }> };
    const visible = Array.from(container.querySelectorAll('.faqs summary')).map(
      (e) => e.textContent
    );
    expect(faq.mainEntity.map((q) => q.name)).toEqual(visible);
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(4);

    const service = blocks[0] as { url: string; provider: { '@id': string } };
    expect(service.url).toBe(`${ORIGIN}/services/${slug}`);
    expect(service.provider['@id']).toBe(`${ORIGIN}/#organization`);

    const crumbs = blocks[2] as { itemListElement: Array<{ item: string }> };
    expect(crumbs.itemListElement[0].item).toBe(`${ORIGIN}/`);
    expect(crumbs.itemListElement.at(-1)?.item).toBe(`${ORIGIN}/services/${slug}`);
  });

  it('location page emits FAQPage + BreadcrumbList from frontmatter', async () => {
    const slug = 'eastbourne';
    const { container } = render(await LocationPageRoute({ params: Promise.resolve({ slug }) }));
    const blocks = jsonLd(container);
    expect(blocks.map((b) => b['@type'])).toEqual(['FAQPage', 'BreadcrumbList']);
    const faq = blocks[0] as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(3);
    const crumbs = blocks[1] as { itemListElement: Array<{ item: string }> };
    expect(crumbs.itemListElement.map((c) => c.item)).toEqual([
      `${ORIGIN}/`,
      `${ORIGIN}/locations`,
      `${ORIGIN}/locations/${slug}`,
    ]);
  });

  it('contact page renders the real details and the form without a Turnstile widget when no site key is set', () => {
    const { container } = render(<ContactPage />);
    const text = container.textContent ?? '';
    expect(text).toContain('01323 589 700');
    expect(text).toContain('office@thegraphickings.co.uk');
    expect(text).toContain('Unit H2, Chaucer Business Park,');
    expect(text).toContain('Mon to Fri 8am to 5pm');
    expect(text).toContain('Saturday by appointment');
    expect(text).toContain('Sunday closed');
    expect(container.querySelector('[data-testid="turnstile-widget"]')).toBeNull();
    expect(container.querySelector('form input[name="website"]')).not.toBeNull();
  });
});
