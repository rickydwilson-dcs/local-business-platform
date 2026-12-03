import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Fidelity harness: built site (next start) vs. the static prototype.
 *
 * Env:
 *   FIDELITY_SITE_URL   default http://localhost:3100  (a PRODUCTION build served by `next start`)
 *   FIDELITY_PROTO_URL  default http://localhost:8801  (python3 -m http.server in the prototype dir)
 *   FIDELITY_PROTO_DIR  default: output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red
 *
 * The suite is serial and shares module state so the final test can prove the
 * run was complete (65 pages x 3 viewports). A partial run fails.
 */
const SITE = process.env.FIDELITY_SITE_URL ?? 'http://localhost:3100';
const PROTO = process.env.FIDELITY_PROTO_URL ?? 'http://localhost:8801';
const PROTO_DIR =
  process.env.FIDELITY_PROTO_DIR ??
  path.resolve(
    __dirname,
    '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
  );
const SITE_ROOT = path.resolve(__dirname, '..');

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1366, height: 640 },
];

interface PageRef {
  file: string;
  route: string;
}

function discoverPages(): PageRef[] {
  const files = readdirSync(PROTO_DIR)
    .filter((f) => f.endsWith('.html') && !f.startsWith('use-cases-options'))
    .sort();
  return files.map((file) => {
    const base = file.replace(/\.html$/, '');
    let route: string;
    if (base === 'index') route = '/';
    else if (base.startsWith('service-')) route = `/services/${base.slice('service-'.length)}`;
    else if (base.startsWith('location-')) route = `/locations/${base.slice('location-'.length)}`;
    else route = `/${base}`;
    return { file, route };
  });
}

const PAGES = discoverPages();
const EXPECTED_PAGES = 65;

interface Over {
  key: string;
  height: number;
}

const measured = { viewportRuns: 0, overflowRuns: 0, pages: new Set<string>() };
const parityCases: string[] = [];
const internalLinks = new Set<string>();

async function overViewport(page: Page, vh: number): Promise<{ over: Over[]; count: number }> {
  return page.evaluate((viewportHeight) => {
    const els = Array.from(document.querySelectorAll('header, section, footer'));
    const over: { key: string; height: number }[] = [];
    for (const el of els) {
      const h = el.getBoundingClientRect().height;
      if (h > viewportHeight + 1) {
        const cls = (el.getAttribute('class') ?? '').split(/\s+/)[0] ?? '';
        over.push({ key: `${el.tagName.toLowerCase()}.${cls}`, height: Math.round(h * 10) / 10 });
      }
    }
    return { over, count: els.length };
  }, vh);
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(600_000);

test('page set is exactly 65 prototype pages', () => {
  const kinds = {
    top: PAGES.filter(
      (p) =>
        !p.file.startsWith('service-') &&
        !p.file.startsWith('location-') &&
        p.file !== 'locations.html' &&
        p.file !== 'services.html'
    ),
  };
  expect(PAGES.length).toBe(EXPECTED_PAGES);
  expect(PAGES.filter((p) => p.file.startsWith('service-')).length).toBe(40);
  expect(PAGES.filter((p) => p.file.startsWith('location-')).length).toBe(19);
  expect(kinds.top.length + 2).toBe(6);
});

test('sections never exceed the viewport (desktop), parity with prototype', async ({ browser }) => {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: vp });
    const page = await context.newPage();
    for (const p of PAGES) {
      const siteRes = await page.goto(`${SITE}${p.route}`, { waitUntil: 'load' });
      expect(siteRes?.status(), `${p.route} status`).toBe(200);
      const site = await overViewport(page, vp.height);
      expect(site.count, `${p.route} has header/section/footer`).toBeGreaterThan(0);

      let proto: { over: Over[]; count: number } = { over: [], count: 0 };
      if (site.over.length > 0) {
        await page.goto(`${PROTO}/${p.file}`, { waitUntil: 'load' });
        proto = await overViewport(page, vp.height);
      }
      const protoKeys = new Set(proto.over.map((o) => o.key));
      const failures = site.over.filter((o) => !protoKeys.has(o.key));
      for (const o of site.over.filter((o) => protoKeys.has(o.key))) {
        parityCases.push(
          `${vp.width}x${vp.height} ${p.route} ${o.key} site=${o.height}px (also over in prototype)`
        );
      }
      expect(
        failures,
        `${vp.width}x${vp.height} ${p.route}: element(s) taller than viewport that are NOT equally tall in the prototype`
      ).toEqual([]);
      measured.pages.add(p.route);
      measured.viewportRuns += 1;
    }
    await context.close();
  }
  console.log(
    `[fidelity] viewport checks: ${measured.viewportRuns}; parity cases: ${parityCases.length}`
  );
  for (const c of parityCases) console.log(`[fidelity] parity: ${c}`);
});

test('contact at 1366x640 stays inside the visible area (prototype exception: 546px)', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 640 } });
  const page = await context.newPage();
  await page.goto(`${SITE}/contact`);
  const siteH = await page.evaluate(() =>
    Array.from(document.querySelectorAll('header, section, footer')).map((e) => ({
      key: `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').split(/\s+/)[0]}`,
      h: Math.round(e.getBoundingClientRect().height),
    }))
  );
  await page.goto(`${PROTO}/contact.html`);
  const protoH = await page.evaluate(() =>
    Array.from(document.querySelectorAll('header, section, footer')).map((e) => ({
      key: `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').split(/\s+/)[0]}`,
      h: Math.round(e.getBoundingClientRect().height),
    }))
  );
  console.log(
    `[fidelity] contact 1366x640 site=${JSON.stringify(siteH)} proto=${JSON.stringify(protoH)}`
  );
  for (const s of siteH) expect(s.h).toBeLessThanOrEqual(641);
  await context.close();
});

test('no horizontal overflow at 390x844 on all pages', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const p of PAGES) {
    const res = await page.goto(`${SITE}${p.route}`, { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    const w = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(w.doc, `${p.route} documentElement.scrollWidth`).toBeLessThanOrEqual(390);
    expect(w.body, `${p.route} body.scrollWidth`).toBeLessThanOrEqual(390);
    measured.overflowRuns += 1;
  }
  await context.close();
});

test('every internal link returns 200', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  for (const p of PAGES) {
    await page.goto(`${SITE}${p.route}`, { waitUntil: 'load' });
    const hrefs = await page.evaluate((origin) => {
      return Array.from(document.querySelectorAll('a[href]'))
        .map((a) => (a as HTMLAnchorElement).href)
        .filter((h) => h.startsWith(origin));
    }, SITE);
    for (const h of hrefs) internalLinks.add(h.split('#')[0]);
  }
  expect(internalLinks.size).toBeGreaterThan(0);
  const bad: string[] = [];
  for (const url of internalLinks) {
    const r = await page.request.get(url);
    if (r.status() !== 200) bad.push(`${r.status()} ${url}`);
  }
  console.log(`[fidelity] unique internal links checked: ${internalLinks.size}`);
  expect(bad).toEqual([]);
  await context.close();
});

test('hero h1 font-stretch and font-weight match the prototype', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const read = () =>
    page.evaluate(() => {
      const h1 = document.querySelector('h1');
      if (!h1) return null;
      const cs = getComputedStyle(h1);
      return {
        stretch: cs.fontStretch,
        weight: cs.fontWeight,
        family: cs.fontFamily.split(',')[0],
      };
    });
  for (const [route, file] of [
    ['/', 'index.html'],
    ['/services/banners', 'service-banners.html'],
  ] as const) {
    await page.goto(`${SITE}${route}`);
    const s = await read();
    await page.goto(`${PROTO}/${file}`);
    const pr = await read();
    console.log(`[fidelity] h1 ${route} site=${JSON.stringify(s)} proto=${JSON.stringify(pr)}`);
    expect(s).not.toBeNull();
    expect(pr).not.toBeNull();
    expect(s!.stretch, `${route} font-stretch`).toBe(pr!.stretch);
    expect(s!.weight, `${route} font-weight`).toBe(pr!.weight);
  }
  await context.close();
});

test('compiled CSS carries every breakpoint the prototype CSS uses', () => {
  const protoQueries = new Set<string>();
  for (const f of ['styles.css', 'inner.css']) {
    const css = readFileSync(path.join(PROTO_DIR, f), 'utf8');
    for (const m of css.matchAll(/@media\s*\(\s*(min|max)-width\s*:\s*([0-9.]+(?:rem|px))\s*\)/g)) {
      protoQueries.add(`${m[1]}-width:${m[2]}`);
    }
  }
  expect(protoQueries.size).toBeGreaterThan(0);
  const cssDir = path.join(SITE_ROOT, '.next/static/css');
  const compiled = readdirSync(cssDir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(path.join(cssDir, f), 'utf8').replace(/\s+/g, ''))
    .join('\n');
  const missing = [...protoQueries].filter((q) => !compiled.includes(`@media(${q})`));
  console.log(
    `[fidelity] prototype breakpoints: ${[...protoQueries].join(', ')}; missing: ${missing.length}`
  );
  expect(missing).toEqual([]);
});

const CSP_PAGES = [
  { name: 'home', route: '/' },
  { name: 'service', route: '/services/banners' },
  { name: 'location', route: '/locations/eastbourne' },
  { name: 'contact', route: '/contact' },
];

for (const target of CSP_PAGES) {
  test(`no console errors or CSP violations, images load: ${target.name}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors: string[] = [];
    const r2Responses: { url: string; status: number }[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) =>
      errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`)
    );
    page.on('response', (r) => {
      if (r.url().includes('r2.dev') || r.url().includes('/_next/image')) {
        r2Responses.push({ url: r.url(), status: r.status() });
      }
    });
    await page.addInitScript(() => {
      (window as unknown as { __csp: string[] }).__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __csp: string[] }).__csp.push(
          `${e.violatedDirective} ${e.blockedURI}`
        );
      });
    });
    await page.goto(`${SITE}${target.route}`, { waitUntil: 'load' });
    // scroll through the page so lazy images load
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState('networkidle');
    const csp = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((i) => !(i.complete && i.naturalWidth > 0))
        .map((i) => i.currentSrc || i.src)
    );
    const imgCount = await page.evaluate(() => document.images.length);
    console.log(
      `[fidelity] ${target.name}: images=${imgCount} r2/next-image responses=${r2Responses.length} errors=${errors.length} csp=${csp.length}`
    );
    expect(csp, 'CSP violations').toEqual([]);
    expect(errors, 'console errors').toEqual([]);
    expect(broken, 'images that failed to load').toEqual([]);
    expect(imgCount).toBeGreaterThan(0);
    expect(r2Responses.length, 'images served from the R2 host').toBeGreaterThan(0);
    expect(r2Responses.filter((r) => r.status !== 200)).toEqual([]);
    await context.close();
  });
}

test('measured exactly 65 pages x 3 desktop viewports (+65 mobile)', () => {
  expect(measured.pages.size).toBe(EXPECTED_PAGES);
  expect(measured.viewportRuns).toBe(EXPECTED_PAGES * VIEWPORTS.length);
  expect(measured.overflowRuns).toBe(EXPECTED_PAGES);
  console.log(
    `[fidelity] measured ${measured.pages.size} pages x ${VIEWPORTS.length} viewports = ${measured.viewportRuns}; mobile overflow runs = ${measured.overflowRuns}`
  );
});
