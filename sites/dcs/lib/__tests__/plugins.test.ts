import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPlugin, getPlugins, joinClients } from '../plugins';

afterEach(() => vi.unstubAllGlobals());

describe('getPlugins', () => {
  it('falls back to the checked-in snapshot when the live host is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ENOTFOUND')));
    const plugins = await getPlugins();
    expect(plugins.length).toBeGreaterThanOrEqual(5);
    expect(plugins.map((p) => p.slug)).toContain('dcs-pim-bridge');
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

  it('prefers a valid live manifest and drops entries with unsafe slugs', async () => {
    const live = {
      plugins: [
        {
          slug: 'good-one',
          name: 'Good',
          version: '1.0.0',
          zip: 'https://x.test/a.zip',
          sha256: 'a'.repeat(64),
        },
        { slug: '../etc', name: 'Bad', version: '1.0.0' },
        { slug: 'no-version', name: 'Bad' },
      ],
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => live }));
    const plugins = await getPlugins();
    expect(plugins.map((p) => p.slug)).toEqual(['good-one']);
    expect(plugins[0]!.iconSrc).toBe('/plugins/good-one/icon-256x256.png');
  });

  it('only offers https downloads and well-formed checksums', async () => {
    const live = {
      plugins: [{ slug: 'p', name: 'P', version: '1', zip: 'javascript:alert(1)', sha256: 'zz' }],
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => live }));
    const [p] = await getPlugins();
    expect(p!.zip).toBe('');
    expect(p!.sha256).toBe('');
  });

  it('getPlugin returns null for an unknown slug', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    expect(await getPlugin('nope')).toBeNull();
  });
});

describe('joinClients', () => {
  it('joins with commas and and', () => {
    expect(joinClients(['A'])).toBe('A');
    expect(joinClients(['A', 'B'])).toBe('A and B');
    expect(joinClients(['A', 'B', 'C'])).toBe('A, B and C');
  });
});
