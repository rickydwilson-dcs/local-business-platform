/**
 * "WordPress plugins" band on /projects (`id="plugins"`): the plugins are
 * shown as work, alongside the case studies. /plugins redirects here.
 */

import Link from 'next/link';
import type { Plugin } from '@/lib/plugins';
import { PluginCards } from './plugin-card';

export function PluginsSection({ plugins }: { plugins: Plugin[] }) {
  if (plugins.length === 0) return null;
  return (
    <section className="sec p--paper" data-ground="paper" id="plugins">
      <p className="eyeless">WordPress plugins</p>
      <h2 className="res">
        Not just websites.
        <br />I build plugins too.
      </h2>
      <p className="lead">
        When an off-the-shelf plugin gets close but not close enough, I write the one that fits.
        Some are general tools; some were made for a single shop. Each one is updated from the
        WordPress admin, like any commercial plugin.{' '}
        <Link href="/services/wordpress-plugins">How custom plugins work</Link>.
      </p>
      <PluginCards plugins={plugins} />
    </section>
  );
}
