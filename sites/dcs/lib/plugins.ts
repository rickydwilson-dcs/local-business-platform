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

export interface PluginRequirements {
  /** Minimum WordPress version. */
  requires: string;
  tested: string;
  php: string;
  /** WooCommerce rows only appear for plugins that declare them. */
  wc: string;
  wcTested: string;
}

export interface PluginRelease {
  version: string;
  /** ISO date, only where git history gives a reliable one. */
  date: string;
  notes: string[];
}

export interface PluginScreen {
  /** Same-origin path under /public/plugins/<slug>/. */
  src: string;
  alt: string;
  caption: string;
}

/** Extra public detail, present for general plugins only. */
export interface PluginDetail {
  requirements: PluginRequirements;
  about: { problem: string; how: string; audience: string } | null;
  featureGroups: { title: string; items: string[] }[];
  compatibility: string[];
  releases: PluginRelease[];
  screens: PluginScreen[];
}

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
  /** Null for plugins whose manifest entry carries no detail (client-specific builds). */
  detail: PluginDetail | null;
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const strs = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0) : [];

const isoDate = (v: unknown): string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';

/** Parse the optional detail block. Anything malformed is dropped, never thrown. */
function normaliseDetail(slug: string, r: Record<string, unknown>): PluginDetail | null {
  const req = (
    r.requirements && typeof r.requirements === 'object' ? r.requirements : null
  ) as Record<string, unknown> | null;
  const aboutRaw = (r.about && typeof r.about === 'object' ? r.about : null) as Record<
    string,
    unknown
  > | null;
  const groups = Array.isArray(r.featureGroups) ? r.featureGroups : [];
  const releases = Array.isArray(r.releases) ? r.releases : [];
  const screens = Array.isArray(r.screens) ? r.screens : [];
  if (!req && !aboutRaw && !groups.length && !releases.length) return null;

  const about =
    aboutRaw && str(aboutRaw.problem) && str(aboutRaw.how) && str(aboutRaw.audience)
      ? { problem: str(aboutRaw.problem), how: str(aboutRaw.how), audience: str(aboutRaw.audience) }
      : null;

  return {
    requirements: {
      requires: str(req?.requires),
      tested: str(req?.tested),
      php: str(req?.php),
      wc: str(req?.wc),
      wcTested: str(req?.wcTested),
    },
    about,
    featureGroups: groups
      .map((g) => {
        const o = (g && typeof g === 'object' ? g : {}) as Record<string, unknown>;
        return { title: str(o.title), items: strs(o.items) };
      })
      .filter((g) => g.title && g.items.length > 0),
    compatibility: strs(r.compatibility),
    releases: releases
      .map((x) => {
        const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
        return { version: str(o.version), date: isoDate(o.date), notes: strs(o.notes) };
      })
      .filter((x) => x.version && x.notes.length > 0),
    screens: screens
      .map((x) => {
        const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
        const file = str(o.file);
        // File names become URL segments: lowercase png only, no path separators.
        if (!/^[a-z0-9][a-z0-9-]*\.png$/.test(file)) return null;
        return { src: `/plugins/${slug}/${file}`, alt: str(o.alt), caption: str(o.caption) };
      })
      .filter((x): x is PluginScreen => x !== null && x.alt.length > 0),
  };
}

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
    detail: normaliseDetail(slug, r),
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
