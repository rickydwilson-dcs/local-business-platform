/**
 * Per-route differences between the built TGK site and the static prototype.
 *
 *   FIDELITY_SITE_URL   default http://localhost:3100
 *   FIDELITY_PROTO_URL  default http://localhost:8801
 *   FIDELITY_PROTO_DIR  default: the a-black-red prototype directory in output/sessions
 *
 * Usage: pnpm --filter tgk exec tsx scripts/fidelity-compare.ts
 * Compares, for each of the prototype's pages: top-level <section> count in <main>,
 * the h1 text, the h2 texts, and the section class sequence. Exit code 1 on any difference.
 */
import { chromium } from '@playwright/test';
import { readdirSync } from 'node:fs';
import path from 'node:path';

const SITE = process.env.FIDELITY_SITE_URL ?? 'http://localhost:3100';
const PROTO = process.env.FIDELITY_PROTO_URL ?? 'http://localhost:8801';
const PROTO_DIR =
  process.env.FIDELITY_PROTO_DIR ??
  path.resolve(
    __dirname,
    '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
  );

interface Snapshot {
  sections: number;
  classes: string[];
  h1: string;
  h2: string[];
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

function routeFor(file: string): string {
  const base = file.replace(/\.html$/, '');
  if (base === 'index') return '/';
  if (base.startsWith('service-')) return `/services/${base.slice(8)}`;
  if (base.startsWith('location-')) return `/locations/${base.slice(9)}`;
  return `/${base}`;
}

async function main(): Promise<void> {
  const files = readdirSync(PROTO_DIR)
    .filter((f) => f.endsWith('.html') && !f.startsWith('use-cases-options'))
    .sort();
  const browser = await chromium.launch();
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage();
  // String expression: tsx/esbuild would inject a __name helper into a serialised function.
  const SNAP = `(() => {
    var n = function (s) { return (s || '').replace(/\\s+/g, ' ').trim(); };
    var secs = Array.from(document.querySelectorAll('main > section, main > div > section'));
    return {
      sections: secs.length,
      classes: secs.map(function (s) { return (s.getAttribute('class') || '').split(/\\s+/)[0] || ''; }),
      h1: n(document.querySelector('h1') ? document.querySelector('h1').textContent : ''),
      h2: Array.from(document.querySelectorAll('main h2')).map(function (h) { return n(h.textContent); })
    };
  })()`;
  const snap = (): Promise<Snapshot> => page.evaluate(SNAP) as Promise<Snapshot>;

  let diffs = 0;
  for (const file of files) {
    const route = routeFor(file);
    await page.goto(`${PROTO}/${file}`, { waitUntil: 'load' });
    const p = await snap();
    await page.goto(`${SITE}${route}`, { waitUntil: 'load' });
    const s = await snap();
    const out: string[] = [];
    if (p.sections !== s.sections) out.push(`section count proto=${p.sections} site=${s.sections}`);
    if (p.classes.join() !== s.classes.join())
      out.push(`section classes proto=[${p.classes}] site=[${s.classes}]`);
    if (norm(p.h1) !== norm(s.h1)) out.push(`h1 proto="${p.h1}" site="${s.h1}"`);
    if (p.h2.join('|') !== s.h2.join('|')) {
      const missing = p.h2.filter((h) => !s.h2.includes(h));
      const extra = s.h2.filter((h) => !p.h2.includes(h));
      out.push(
        `h2 differences missing-on-site=${JSON.stringify(missing)} extra-on-site=${JSON.stringify(extra)}`
      );
    }
    if (out.length) {
      diffs += 1;
      console.log(`${route}  (${file})\n  - ${out.join('\n  - ')}`);
    }
  }
  console.log(`\n${files.length} routes compared, ${diffs} with differences`);
  await browser.close();
  process.exit(diffs ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
