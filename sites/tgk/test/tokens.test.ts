// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { defaultTheme, deepMerge, generateCssVariables } from '@platform/theme-system';
import type { ThemeConfig } from '@platform/theme-system';
import { themeConfig, tgkColorTokens, tgkLayoutTokens, tgkFontFallbacks } from '../theme.config';

const PROTO_CSS = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/styles.css'
);

function rootVars(css: string): Record<string, string> {
  const block = /:root\s*\{([^}]*)\}/.exec(css);
  if (!block) throw new Error('no :root block');
  const out: Record<string, string> = {};
  for (const m of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

const proto = rootVars(readFileSync(PROTO_CSS, 'utf8'));
const resolved = generateCssVariables(
  deepMerge(
    defaultTheme as unknown as Record<string, unknown>,
    themeConfig as unknown as Record<string, unknown>
  ) as unknown as ThemeConfig
);
const globalsRoot = rootVars(readFileSync(path.resolve(__dirname, '../app/globals.css'), 'utf8'));

describe('tgk tokens match the prototype :root', () => {
  const tgkVars = Object.entries(proto).filter(([k]) => k.startsWith('--tgk-'));

  it('parsed a real set of prototype variables', () => {
    expect(tgkVars.length).toBeGreaterThanOrEqual(11);
  });

  it('every prototype --tgk-* variable has an equal-valued token', () => {
    let compared = 0;
    for (const [name, value] of tgkVars) {
      const key = name.replace('--tgk-', '');
      if (key === 'font') {
        // Prototype: "Archivo", system-ui, sans-serif. Archivo itself is next/font's job.
        expect(value).toBe(`"Archivo", ${tgkFontFallbacks.join(', ')}`);
        expect(globalsRoot[name]).toBe(`var(--font-archivo), ${tgkFontFallbacks.join(', ')}`);
      } else if (key in tgkColorTokens) {
        const token = tgkColorTokens[key as keyof typeof tgkColorTokens];
        expect(token.toLowerCase()).toBe(value.toLowerCase());
        expect(resolved[`--color-tgk-${key}`]?.toLowerCase()).toBe(value.toLowerCase());
        expect(globalsRoot[name]).toBe(`var(--color-tgk-${key})`);
      } else if (key in tgkLayoutTokens) {
        expect(tgkLayoutTokens[key as keyof typeof tgkLayoutTokens]).toBe(value);
        expect(globalsRoot[name]).toBe(value);
      } else {
        throw new Error(`prototype variable ${name} has no token`);
      }
      compared++;
    }
    expect(compared).toBeGreaterThan(0);
    expect(compared).toBe(tgkVars.length);
  });

  it('standard brand/surface slots are filled from the prototype palette', () => {
    expect(resolved['--color-brand-primary'].toLowerCase()).toBe(proto['--tgk-red'].toLowerCase());
    expect(resolved['--color-surface-background'].toLowerCase()).toBe(
      proto['--tgk-black'].toLowerCase()
    );
    expect(resolved['--color-surface-foreground'].toLowerCase()).toBe(
      proto['--tgk-paper'].toLowerCase()
    );
  });
});

describe('tgk Archivo font', () => {
  const dir = path.resolve(__dirname, '../lib/fonts');
  it('self-hosted variable woff2 exists and is non-trivial', () => {
    const size = statSync(path.join(dir, 'archivo-latin-wdth-normal.woff2')).size;
    expect(size).toBeGreaterThan(50_000);
  });
  it('loader points at that file, exposes --font-archivo, and declares the wdth range', () => {
    const src = readFileSync(path.join(dir, 'archivo.ts'), 'utf8');
    expect(src).toContain("src: './archivo-latin-wdth-normal.woff2'");
    expect(src).toContain("variable: '--font-archivo'");
    expect(src).toContain('62% 125%');
  });
  it('theme font stacks reference the loader variable', () => {
    expect(themeConfig.typography?.fontFamily?.sans?.[0]).toBe('var(--font-archivo)');
    expect(themeConfig.typography?.fontFamily?.heading?.[0]).toBe('var(--font-archivo)');
  });
});
