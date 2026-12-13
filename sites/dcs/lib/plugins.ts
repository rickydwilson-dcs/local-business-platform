/**
 * Plugin showcase data.
 *
 * The plugins repo (`dcs-wp-plugins`) publishes `plugins.json` next to the
 * update feed at `PLUGINS_MANIFEST_URL`. We read it at build / ISR time
 * (revalidated hourly) and fall back to the checked-in snapshot in
 * `content/plugins/plugins.json`, so a build never fails because the host is
 * down or not live yet. Icons and banners are served from `public/plugins/`
 * (copied from the repo) rather than hotlinked from the update host.
 *
 * Refresh the snapshot and images with `scripts/sync-plugins-snapshot.sh`.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const PLUGINS_MANIFEST_URL =
  process.env.PLUGINS_MANIFEST_URL ??
  'https://plugins.digitalconsultingservices.co.uk/plugins.json';

export type PluginKind = 'general' | 'client-specific';

export interface PluginChangelogEntry {
  version: string;
  notes: string;
}

export interface Plugin {
  slug: string;
  name: string;
  fullName: string;
  summary: string;
  kind: PluginKind;
  clients: string[];
  version: string;
  requires: string;
  requiresPhp: string;
  tested: string;
  updated: string;
  license: string;
  tags: string[];
  description: string;
  changelog: PluginChangelogEntry[];
  zip: string;
  sha256: string;
  /** Same-origin paths under /public/plugins/<slug>/. */
  iconSrc: string;
  bannerSrc: string;
}

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const strs = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

/** Validate one manifest entry; returns null (entry dropped) if unusable. */
function normalise(raw: unknown): Plugin | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const slug = str(r.slug);
  // Slugs become URL segments and file paths, so keep them strict.
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug) || !str(r.version) || !str(r.name)) return null;
  const zip = str(r.zip);
  return {
    slug,
    name: str(r.name),
    fullName: str(r.fullName, str(r.name)),
    summary: str(r.summary),
    kind: r.kind === 'client-specific' ? 'client-specific' : 'general',
    clients: strs(r.clients),
    version: str(r.version),
    requires: str(r.requires),
    requiresPhp: str(r.requiresPhp),
    tested: str(r.tested),
    updated: str(r.updated),
    license: str(r.license),
    tags: strs(r.tags),
    description: str(r.description),
    changelog: Array.isArray(r.changelog)
      ? r.changelog
          .map((c) =>
            c && typeof c === 'object'
              ? {
                  version: str((c as Record<string, unknown>).version),
                  notes: str((c as Record<string, unknown>).notes),
                }
              : null
          )
          .filter((c): c is PluginChangelogEntry => !!c && !!c.version)
      : [],
    // Only https links to the plugins host are offered as downloads.
    zip: zip.startsWith('https://') ? zip : '',
    sha256: /^[a-f0-9]{64}$/i.test(str(r.sha256)) ? str(r.sha256) : '',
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
  const d = new Date(value.replace(' ', 'T') + (value.includes('T') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return '';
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
