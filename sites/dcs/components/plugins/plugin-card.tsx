/**
 * One plugin as a `.card` (icon on navy, name, headline, General / Client
 * build tag). Shared by the /projects "WordPress plugins" section and the
 * /services/wordpress-plugins examples. Links to /plugins/<slug>.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import type { Plugin } from '@/lib/plugins';

const ARROW = (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2 8h11M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function PluginCard({ plugin }: { plugin: Plugin }) {
  const clientBuild = plugin.kind === 'client-specific';
  return (
    <Link className="card" href={`/plugins/${plugin.slug}`}>
      <div className="plug__well">
        {/* Fixed pre-sized PNG from /public; next/image would add a loader for no gain. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={plugin.iconSrc} alt="" width={256} height={256} loading="lazy" />
      </div>
      <span className="card__tag">{clientBuild ? 'Client build' : 'General'}</span>
      <div className="plug__body">
        <div className="card__t">{plugin.fullName}</div>
        <p className="card__s">{plugin.headline}</p>
        <span className="card__link">
          See the plugin
          {ARROW}
        </span>
      </div>
    </Link>
  );
}

export function PluginCards({ plugins }: { plugins: Plugin[] }) {
  return (
    <div className="cards cards--3">
      {plugins.map((p) => (
        <PluginCard key={p.slug} plugin={p} />
      ))}
    </div>
  );
}
