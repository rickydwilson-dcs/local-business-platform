#!/usr/bin/env tsx
/**
 * One-off, idempotent converter: TGK prototype content (raw JSON inside .mdx)
 * to YAML-frontmatter MDX in sites/tgk/content/. Also copies categories.json,
 * portfolio.json and portfolio-captions.tsv.
 *
 * Only transformation: a leading "Illustrative mock-up: " is stripped from any
 * string and the remainder capitalised (every rewrite is logged). An
 * "Illustrative mock-up" that is NOT a leading prefix aborts the run.
 *
 * Usage: tsx scripts/convert-prototype-content.ts [--dry-run]
 */

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const PROTO = path.resolve(
  __dirname,
  '../../../output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/content'
);
const OUT = path.resolve(__dirname, '../content');
const dryRun = process.argv.includes('--dry-run');
const PREFIX = 'Illustrative mock-up: ';

const rewrites: string[] = [];

function rewriteStrings(value: unknown, where: string): unknown {
  if (typeof value === 'string') {
    let s = value;
    if (s.startsWith(PREFIX)) {
      const rest = s.slice(PREFIX.length);
      s = rest.charAt(0).toUpperCase() + rest.slice(1);
      rewrites.push(`${where}: "${value}" -> "${s}"`);
    }
    if (s.includes('Illustrative mock-up'))
      throw new Error(`${where}: non-prefix "Illustrative mock-up" in: ${value}`);
    return s;
  }
  if (Array.isArray(value)) return value.map((v, i) => rewriteStrings(v, `${where}[${i}]`));
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, rewriteStrings(v, `${where}.${k}`)])
    );
  return value;
}

function write(file: string, content: string): void {
  if (!dryRun) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
}

function convertDir(kind: 'services' | 'locations'): number {
  const dir = path.join(PROTO, kind);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .sort();
  for (const f of files) {
    const raw = fs.readFileSync(path.join(dir, f), 'utf-8');
    const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`${kind}/${f}: no frontmatter block`);
    let data: unknown;
    try {
      data = JSON.parse(m[1]);
    } catch (e) {
      throw new Error(`${kind}/${f}: invalid JSON frontmatter: ${(e as Error).message}\n${m[1]}`);
    }
    const body = m[2].trim();
    const converted = rewriteStrings(data, `${kind}/${f}`) as Record<string, unknown>;
    const out = matter.stringify(body ? `\n${body}\n` : '', converted, { lineWidth: -1 } as never);
    write(path.join(OUT, kind, f), out);
    if (body) console.log(`  body preserved: ${kind}/${f}`);
  }
  return files.length;
}

function copyData(name: string): void {
  const raw = fs.readFileSync(path.join(PROTO, name), 'utf-8');
  let out = raw;
  if (name.endsWith('.json')) {
    out = JSON.stringify(rewriteStrings(JSON.parse(raw), name), null, 2) + '\n';
  } else {
    out = raw
      .split('\n')
      .map((l) => String(rewriteStrings(l, `${name}`)))
      .join('\n');
  }
  write(path.join(OUT, name), out);
}

const s = convertDir('services');
const l = convertDir('locations');
['categories.json', 'portfolio.json', 'portfolio-captions.tsv'].forEach(copyData);
console.log(
  `${dryRun ? '[dry-run] would write' : 'wrote'} ${s} services, ${l} locations, 3 data files`
);
console.log(`imageAlt/other rewrites: ${rewrites.length}`);
rewrites.forEach((r) => console.log(`  ${r}`));
