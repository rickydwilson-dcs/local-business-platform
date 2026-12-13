import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatPluginDate, getPlugin, getPlugins, joinClients } from '../plugins';

afterEach(() => vi.unstubAllGlobals());

const entry = (over: Record<string, unknown> = {}) => ({
  slug: 'good-one',
  name: 'Good',
  fullName: 'DCS Good',
  kind: 'general',
  clients: [],
  headline: 'A headline',
  summary: 'A summary.',
  highlights: ['One', 'Two'],
  version: '1.0.0',
  updated: '2026-12-13',
  ...over,
});

describe('getPlugins', () => {
  it('falls back to the checked-in snapshot when the live host is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ENOTFOUND')));
    const plugins = await getPlugins();
    expect(plugins.map((p) => p.slug)).toEqual(
      expect.arrayContaining(['dcs-cookie-consent', 'dcs-filter', 'dcs-pim-bridge'])
    );
  });

  it('falls back when the live host returns a non-200 or garbage', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    expect((await getPlugins()).length).toBeGreaterThanOrEqual(5);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ plugins: 'nope' }) })
    );
    expect((await getPlugins()).length).toBeGreaterThanOrEqual(5);
  });

  it('prefers a valid live manifest and drops unusable entries', async () => {
    const live = {
      plugins: [
        entry(),
        entry({ slug: '../etc' }),
        entry({ slug: 'no-headline', headline: '' }),
        null,
      ],
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => live }));
    const plugins = await getPlugins();
    expect(plugins.map((p) => p.slug)).toEqual(['good-one']);
    expect(plugins[0]!.iconSrc).toBe('/plugins/good-one/icon-256x256.png');
    expect(plugins[0]!.bannerSrc).toBe('/plugins/good-one/banner-1544x500.png');
  });

  it('only carries the public showcase fields, whatever the manifest contains', async () => {
    const live = {
      plugins: [
        entry({
          description: 'secret readme',
          changelog: [{ version: '1', notes: 'x' }],
          zip: 'https://x.test/a.zip',
          sha256: 'a'.repeat(64),
        }),
      ],
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => live }));
    const [p] = await getPlugins();
    expect(Object.keys(p!).sort()).toEqual(
      [
        'bannerSrc',
        'clients',
        'detail',
        'fullName',
        'headline',
        'highlights',
        'iconSrc',
        'kind',
        'name',
        'slug',
        'summary',
        'updated',
        'version',
      ].sort()
    );
  });

  it('the snapshot itself contains no downloads, readme text or technical fields', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const raw = JSON.stringify(await import('../../content/plugins/plugins.json'));
    for (const banned of [
      '"zip"',
      '"sha256"',
      '"description"',
      '"changelog"',
      'cpf-pim/v1',
      'X-CPF',
    ]) {
      expect(raw).not.toContain(banned);
    }
  });

  it('getPlugin returns null for an unknown slug', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    expect(await getPlugin('nope')).toBeNull();
  });
});

describe('helpers', () => {
  it('joinClients joins with commas and and', () => {
    expect(joinClients(['A'])).toBe('A');
    expect(joinClients(['A', 'B'])).toBe('A and B');
    expect(joinClients(['A', 'B', 'C'])).toBe('A, B and C');
  });

  it('formatPluginDate formats ISO dates and tolerates blanks', () => {
    expect(formatPluginDate('2026-12-13')).toBe('13 December 2026');
    expect(formatPluginDate('')).toBe('');
  });
});

describe('plugin detail', () => {
  const detailEntry = () =>
    entry({
      requirements: { requires: '6.4', tested: '6.7', php: '7.4', wc: '9.0', wcTested: '9.5' },
      about: { problem: 'P', how: 'H', audience: 'A' },
      featureGroups: [
        { title: 'Group', items: ['One', 'Two'] },
        { title: 'Empty', items: [] },
      ],
      compatibility: ['Works here'],
      releases: [
        { version: '1.0.0', date: '2026-12-12', notes: ['Did a thing.'] },
        { version: '0.9.0', notes: ['Earlier.'] },
        { version: '0.8.0', notes: [] },
      ],
      screens: [
        { file: 'shot-one.png', alt: 'A shot', caption: 'Caption.' },
        { file: '../evil.png', alt: 'x', caption: 'x' },
        { file: 'no-alt.png', alt: '', caption: 'x' },
      ],
    });

  it('parses requirements, about, feature groups, releases and screenshots', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ plugins: [detailEntry()] }) })
    );
    const [p] = await getPlugins();
    const d = p!.detail!;
    expect(d.requirements).toMatchObject({ requires: '6.4', tested: '6.7', php: '7.4', wc: '9.0' });
    expect(d.about).toEqual({ problem: 'P', how: 'H', audience: 'A' });
    expect(d.featureGroups).toEqual([{ title: 'Group', items: ['One', 'Two'] }]);
    expect(d.releases.map((r) => r.version)).toEqual(['1.0.0', '0.9.0']);
    expect(d.releases[0]!.date).toBe('2026-12-12');
    expect(d.releases[1]!.date).toBe('');
  });

  it("only keeps well-formed screenshot file names, served from the plugin's own folder", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ plugins: [detailEntry()] }) })
    );
    const [p] = await getPlugins();
    expect(p!.detail!.screens).toEqual([
      { src: '/plugins/good-one/shot-one.png', alt: 'A shot', caption: 'Caption.' },
    ]);
  });

  it('is null for an entry with no detail, so client-specific pages stay brief', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ plugins: [entry()] }) })
    );
    expect((await getPlugins())[0]!.detail).toBeNull();
  });

  it('the checked-in snapshot carries detail for the two general plugins only', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const plugins = await getPlugins();
    for (const p of plugins) {
      expect(p.detail !== null, `${p.slug}`).toBe(p.kind === 'general');
    }
    const filter = plugins.find((p) => p.slug === 'dcs-filter')!;
    expect(filter.detail!.releases.length).toBeGreaterThanOrEqual(5);
    expect(filter.detail!.screens.length).toBeGreaterThan(0);
  });

  it('no public string anywhere in the snapshot contains a forbidden internal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const raw = JSON.stringify(await import('../../content/plugins/plugins.json'));
    for (const re of [
      /X-CPF-PIM-Secret/i,
      /cpf-pim\/v/i,
      /sha-?256/i,
      /\.zip\b/i,
      /X-DCS-Key/i,
      /DCS_PLUGINS_UPDATE_KEY/i,
      /DCS_UPDATE_KEY/i,
      /info\.json/i,
      /Update URI/i,
    ]) {
      expect(raw, String(re)).not.toMatch(re);
    }
  });
});
