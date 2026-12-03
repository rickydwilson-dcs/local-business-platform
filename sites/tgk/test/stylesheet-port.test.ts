// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SITE = path.resolve(__dirname, '..');
const PROTO = path.resolve(
  SITE,
  '../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red'
);
const read = (p: string) => readFileSync(p, 'utf8');

const proto = {
  styles: read(path.join(PROTO, 'styles.css')),
  inner: read(path.join(PROTO, 'inner.css')),
};
const ported = {
  styles: read(path.join(SITE, 'app/styles/tgk.css')),
  inner: read(path.join(SITE, 'app/styles/tgk-inner.css')),
};

/** Zero-specificity guard that keeps inner.css off the homepage (prototype index.html never loaded it). */
const HOME_GUARD = ':where(:not(.tgk-home *))';

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Selector preludes of every style rule (at-rule preludes skipped), in source order. */
function selectors(css: string): string[] {
  const out: string[] = [];
  for (const m of stripComments(css).matchAll(/([^{}]+)\{/g)) {
    const p = m[1].trim().replace(/\s+/g, ' ');
    if (!p.startsWith('@')) out.push(p);
  }
  return out;
}

function classSet(css: string): Set<string> {
  const out = new Set<string>();
  for (const sel of selectors(css)) {
    for (const c of sel.matchAll(/\.((?:\\.|[A-Za-z_-])(?:\\.|[\w-])*)/g)) {
      out.add(c[1].replace(/\\/g, ''));
    }
  }
  return out;
}

/** Every rule as "selector{declarations}", whitespace-normalised, in order. */
function rules(css: string): string[] {
  const out: string[] = [];
  for (const m of stripComments(css).matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    out.push(`${m[1].trim().replace(/\s+/g, ' ')}{${m[2].trim().replace(/\s+/g, ' ')}}`);
  }
  return out;
}

describe('prototype stylesheet port', () => {
  it('every class selector in the prototype CSS exists in the ported CSS', () => {
    const want = new Set([...classSet(proto.styles), ...classSet(proto.inner)]);
    const have = new Set([...classSet(ported.styles), ...classSet(ported.inner)]);
    const missing = [...want].filter((c) => !have.has(c));
    expect(want.size).toBeGreaterThan(100);
    expect(missing).toEqual([]);
  });

  // Stronger than the class check: the port keeps every rule, in order, and changes only the
  // documented substitutions (see the header comments in app/styles/*.css).
  const SUBS: Array<[RegExp, string]> = [
    [/100svh/g, '100lvh'],
    [/rgba\(22,14,11,\.25\)/g, 'color-mix(in srgb, var(--tgk-black) 25%, transparent)'],
    [/#1990da/g, 'var(--tgk-tape-kings)'],
    [/#f2c200/g, 'var(--tgk-clothing-kings)'],
    [/background: #000;/g, 'background: var(--tgk-ink);'],
    [/rgba\(0,0,0,\.85\)/g, 'color-mix(in srgb, var(--tgk-ink) 85%, transparent)'],
    [/rgba\(10,6,4,\.96\)/g, 'var(--tgk-lightbox)'],
  ];
  const applySubs = (r: string) =>
    SUBS.reduce((acc, [re, to]) => acc.replace(re, to), r)
      // svh kept inside font-size/padding clamps and the lightbox image fit
      .replace(/(clamp\([^;]*?)100lvh/g, '$1100svh');
  const PREFLIGHT_RESTORES = [
    'a{text-decoration: underline;}',
    'ol{list-style: decimal; margin-block: 1em; padding-inline-start: 40px;}',
    '::file-selector-button{font: revert;}',
  ];

  it('styles.css: same rules in the same order, minus :root, plus the preflight restores', () => {
    const want = rules(proto.styles)
      .filter((r) => !r.startsWith(':root{'))
      .map(applySubs);
    const have = rules(ported.styles).filter((r) => !PREFLIGHT_RESTORES.includes(r));
    expect(want.length).toBeGreaterThan(150);
    expect(have).toEqual(want);
    for (const r of PREFLIGHT_RESTORES) expect(rules(ported.styles)).toContain(r);
  });

  it('inner.css: every selector carries the home guard', () => {
    const sels = selectors(ported.inner).flatMap((p) => p.split(','));
    expect(sels.length).toBeGreaterThan(200);
    expect(sels.filter((s) => !s.includes(HOME_GUARD))).toEqual([]);
  });

  it('inner.css: same rules in the same order, colour literals tokenised', () => {
    const want = rules(proto.inner).map((r) =>
      applySubs(r).replace('calc(100lvh - 6rem)', 'calc(100svh - 6rem)')
    );
    const have = rules(ported.inner).map((r) => r.split(HOME_GUARD).join(''));
    expect(want.length).toBeGreaterThan(150);
    expect(have).toEqual(want);
  });

  it('no colour literals in the ported CSS', () => {
    for (const css of [ported.styles, ported.inner]) {
      const body = stripComments(css).replace(/color-mix\([^)]*\)/g, '');
      expect(body).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    }
  });

  it('viewport-covering heights use lvh, never svh', () => {
    // Exception: `.pf-lb img` max-height fits an image inside the visible area (not a cover).
    let checked = 0;
    for (const raw of [...rules(ported.styles), ...rules(ported.inner)]) {
      const r = raw.split(HOME_GUARD).join('');
      if (r.startsWith('.pf-lb img{')) continue;
      for (const m of r.matchAll(/(?:[;{\s])((?:max-)?height:[^;}]*)/g)) {
        expect(m[1]).not.toMatch(/\d+svh/);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(10);
  });
});

describe('class-name collisions', () => {
  const portedClasses = new Set([...classSet(ported.styles), ...classSet(ported.inner)]);

  it('no class emitted by Tailwind or its plugins (typography, theme-system) shares a ported name', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'tgk-tw-'));
    const input = path.join(dir, 'in.css');
    const output = path.join(dir, 'out.css');
    writeFileSync(input, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
    execFileSync(
      path.join(SITE, 'node_modules/.bin/tailwindcss'),
      ['-c', 'tailwind.config.ts', '-i', input, '-o', output],
      { cwd: SITE, stdio: 'pipe' }
    );
    const emitted = classSet(read(output));
    expect(emitted.size).toBeGreaterThan(100);
    expect(emitted.has('prose')).toBe(true); // typography is live, so this check means something
    expect([...portedClasses].filter((c) => emitted.has(c))).toEqual([]);
    expect(portedClasses.has('prose')).toBe(false);
  }, 60_000);

  it('globals.css hand-authored classes do not redefine a ported class', () => {
    // `open` is a state modifier used only compounded in both sheets
    // (`.mobile-menu-overlay.open` there, `.nav.open` here), so it never applies across them.
    const globals = classSet(read(path.join(SITE, 'app/globals.css')));
    const clash = [...portedClasses].filter((c) => globals.has(c) && c !== 'open');
    expect(clash).toEqual([]);
  });

  it('the site header carries no backdrop-filter/transform (mobile dropdown containing block)', () => {
    const headerRules = rules(ported.styles).filter((r) => /^\.site-header[ {]/.test(r));
    expect(headerRules.length).toBeGreaterThan(0);
    for (const r of headerRules) expect(r).not.toMatch(/backdrop-filter|transform/);
  });
});
