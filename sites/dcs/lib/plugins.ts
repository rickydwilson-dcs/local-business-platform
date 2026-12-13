/**
 * Plugin showcase data.
 *
 * The plugins repo (`dcs-wp-plugins`) publishes `plugins.json` at
 * `PLUGINS_MANIFEST_URL`. It carries marketing copy only (headline, summary,
 * highlights, version, last-updated), by design: nothing technical about a
 * plugin is published here. We read it at build / ISR time (revalidated
 * hourly) and fall back to the checked-in snapshot in
 * `content/plugins/plugins.json`, so a build never fails because the host is
 * down or not live yet. Icons and banners are served from `public/plugins/`
 * rather than hotlinked; the manifest's own image URLs are ignored.
 *
 * Refresh the snapshot and images with `scripts/sync-plugins-snapshot.sh`.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const PLUGINS_MANIFEST_URL =
  process.env.PLUGINS_MANIFEST_URL ??
  'https://plugins.digitalconsultingservices.co.uk/plugins.json';

export type PluginKind = 'general' | 'client-specific';

export interface Plugin {
  slug: string;
  name: string;
  fullName: string;
  kind: PluginKind;
  clients: string[];
  headline: string;
  summary: string;
  highlights: string[];
  version: string;
  /** ISO date, YYYY-MM-DD (a full timestamp is accepted and trimmed). */
  updated: string;
  /** Same-origin paths under /public/plugins/<slug>/. */
  iconSrc: string;
  bannerSrc: string;
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const strs = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0) : [];

/** Validate one manifest entry; returns null (entry dropped) if unusable. */
function normalise(raw: unknown): Plugin | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const slug = str(r.slug);
  // Slugs become URL segments and file paths, so keep them strict.
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug) || !str(r.name) || !str(r.headline) || !str(r.summary)) {
    return null;
  }
  return {
    slug,
    name: str(r.name),
    fullName: str(r.fullName) || str(r.name),
    kind: r.kind === 'client-specific' ? 'client-specific' : 'general',
    clients: strs(r.clients),
    headline: str(r.headline),
    summary: str(r.summary),
    highlights: strs(r.highlights),
    version: str(r.version),
    updated: /^\d{4}-\d{2}-\d{2}/.test(str(r.updated)) ? str(r.updated).slice(0, 10) : '',
    iconSrc: `/plugins/${slug}/icon-256x256.png`,
    bannerSrc: `/plugins/${slug}/banner-1544x500.png`,
  };
}

function parseManifest(json: unknown): Plugin[] {
  const list = json && typeof json === 'object' ? (json as { plugins?: unknown }).plugins : null;
  if (!Array.isArray(list)) return [];
  return list.map(normalise).filter((p): p is Plugin => p !== null);
}

async function loadSnapshot(): Promise<Plugin[]> {
  const file = path.join(process.cwd(), 'content', 'plugins', 'plugins.json');
  return parseManifest(JSON.parse(await readFile(file, 'utf8')));
}

export async function getPlugins(): Promise<Plugin[]> {
  try {
    const res = await fetch(PLUGINS_MANIFEST_URL, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const live = parseManifest(await res.json());
      if (live.length > 0) return live;
    }
  } catch {
    // Host down, not live yet, or bad JSON: use the snapshot.
  }
  return loadSnapshot();
}

export async function getPlugin(slug: string): Promise<Plugin | null> {
  return (await getPlugins()).find((p) => p.slug === slug) ?? null;
}

export function formatPluginDate(value: string): string {
  const d = new Date(`${value}T00:00:00Z`);
  if (!value || Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export function joinClients(clients: string[]): string {
  if (clients.length <= 1) return clients[0] ?? '';
  return `${clients.slice(0, -1).join(', ')} and ${clients[clients.length - 1]}`;
}
