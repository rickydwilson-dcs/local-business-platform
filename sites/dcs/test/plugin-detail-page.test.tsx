import { describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { PluginDetailPage } from '../components/plugins/plugin-detail-page';
import { getPlugins } from '../lib/plugins';

/**
 * The detail page for the general plugins carries real detail; the client-specific
 * builds stay brief; and nothing technical leaks into the rendered HTML.
 * Renders from the checked-in snapshot (the live host is stubbed unreachable).
 */

const FORBIDDEN = [
  'X-CPF-PIM-Secret',
  'cpf-pim/v1',
  'sha256',
  '.zip',
  'X-DCS-Key',
  'DCS_PLUGINS_UPDATE_KEY',
  'DCS_UPDATE_KEY',
  'info.json',
  'Update URI',
];

async function pages() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
  const plugins = await getPlugins();
  return plugins.map((plugin) => ({
    plugin,
    html: renderToStaticMarkup(React.createElement(PluginDetailPage, { plugin })),
  }));
}

describe('/plugins/[slug] detail pages', () => {
  it('general plugins render requirements, features, screenshots and version history', async () => {
    for (const { plugin, html } of (await pages()).filter((p) => p.plugin.kind === 'general')) {
      const label = plugin.slug;
      expect(html, label).toContain('Requires WordPress');
      expect(html, label).toContain('Tested up to');
      expect(html, label).toContain('Requires PHP');
      expect(html, label).toContain('The problem');
      expect(html, label).toContain('Compatibility');
      expect(html, label).toContain('Version history');
      expect(html, label).toContain('Not a public download');
      expect(html, label).toContain('Ask about access');
      expect(html, label).toContain(`/plugins/${plugin.slug}/`);
      expect(html, label).toContain('href="/contact"');
    }
  });

  it('shows no download button or link on any page', async () => {
    for (const { plugin, html } of await pages()) {
      expect(html, plugin.slug).not.toMatch(/<a[^>]*\sdownload[\s=>]/i);
      expect(html, plugin.slug).not.toMatch(/<a[^>]+href="[^"]*\.(zip|json)"/i);
    }
  });

  it('client-specific plugins stay brief: no detail sections', async () => {
    const clientPages = (await pages()).filter((p) => p.plugin.kind === 'client-specific');
    expect(clientPages.length).toBeGreaterThan(0);
    for (const { plugin, html } of clientPages) {
      expect(html, plugin.slug).not.toContain('Version history');
      expect(html, plugin.slug).not.toContain('Requires WordPress');
      expect(html, plugin.slug).not.toContain('Screenshots');
      expect(html, plugin.slug).toContain('not publicly available');
    }
  });

  it('no rendered page contains a forbidden internal', async () => {
    for (const { plugin, html } of await pages()) {
      for (const bad of FORBIDDEN) expect(html, `${plugin.slug}: ${bad}`).not.toContain(bad);
    }
  });
});
