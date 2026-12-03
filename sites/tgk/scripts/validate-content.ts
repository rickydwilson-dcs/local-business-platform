#!/usr/bin/env tsx
/**
 * TGK content validation: schemas for services, locations, categories and
 * portfolio, plus cross-references and the "Illustrative mock-up" sweep.
 * Fails fast: prints every offending record and exits 1.
 *
 * Usage: pnpm --filter tgk run validate:content
 */

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { ZodType } from 'zod';
import {
  ServiceFrontmatterSchema,
  LocationFrontmatterSchema,
  CategorySchema,
  PortfolioSchema,
  ILLUSTRATIVE_PREFIX,
  collectStrings,
  checkReferences,
  type ServiceFrontmatter,
  type LocationFrontmatter,
} from '../lib/content-schemas';

const root = path.resolve(__dirname, '..', 'content');
const errors: string[] = [];
let total = 0;
let ok = 0;

function check<T>(label: string, schema: ZodType<T>, data: unknown): T | undefined {
  total++;
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    for (const issue of parsed.error.issues)
      errors.push(`${label}: ${issue.path.join('.')}: ${issue.message}`);
    return undefined;
  }
  if (collectStrings(data).some((s) => s.includes(ILLUSTRATIVE_PREFIX))) {
    errors.push(`${label}: contains "${ILLUSTRATIVE_PREFIX}"`);
    return undefined;
  }
  ok++;
  return parsed.data;
}

function loadDir<T>(dir: string, schema: ZodType<T>): Record<string, T> {
  const out: Record<string, T> = {};
  for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith('.mdx'))) {
    const { data } = matter(fs.readFileSync(path.join(root, dir, f), 'utf-8'));
    const v = check(`${dir}/${f}`, schema, data);
    if (v) out[f.replace(/\.mdx$/, '')] = v;
  }
  return out;
}

const services = loadDir('services', ServiceFrontmatterSchema);
const locations = loadDir('locations', LocationFrontmatterSchema);
const catsRaw = JSON.parse(fs.readFileSync(path.join(root, 'categories.json'), 'utf-8'));
const categories = Array.isArray(catsRaw)
  ? catsRaw.map((c, i) => check(`categories.json[${i}]`, CategorySchema, c))
  : [];
const portfolio = check(
  'portfolio.json',
  PortfolioSchema,
  JSON.parse(fs.readFileSync(path.join(root, 'portfolio.json'), 'utf-8'))
);

if (categories.every(Boolean) && portfolio) {
  total++;
  const refErrors = checkReferences({
    services: services as Record<string, ServiceFrontmatter>,
    locations: locations as Record<string, LocationFrontmatter>,
    categories: categories as NonNullable<(typeof categories)[number]>[],
    portfolio,
  });
  if (refErrors.length) errors.push(...refErrors);
  else ok++;
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`FAIL: ${ok}/${total} records, ${errors.length} errors`);
  process.exit(1);
}
console.log(`PASS: ${ok}/${total} records, 0 errors`);
