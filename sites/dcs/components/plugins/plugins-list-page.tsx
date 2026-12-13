/**
 * `/plugins` — the plugin showcase index. Same r9 anatomy as `/projects`
 * (breadcrumb + `.mast`, then `.sec` bands); the chrome comes from
 * `app/(site)/layout.tsx`.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import { joinClients, type Plugin } from '@/lib/plugins';
import { PluginsCta } from './plugins-cta';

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

function PluginCard({ plugin }: { plugin: Plugin }) {
  return (
    <Link className="card" href={`/plugins/${plugin.slug}`}>
      <div className="plug__well">
        {/* Fixed pre-sized PNG from /public; next/image would add a loader for no gain. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={plugin.iconSrc} alt="" width={256} height={256} loading="lazy" />
      </div>
      <div className="plug__body">
        <div className="card__t">{plugin.fullName}</div>
        <p className="card__s">{plugin.headline}</p>
        {plugin.kind === 'client-specific' && plugin.clients.length > 0 ? (
          <p className="plug__clients">Built for {joinClients(plugin.clients)}</p>
        ) : null}
        <p className="plug__meta">Version {plugin.version}</p>
        <span className="card__link">
          Read more
          {ARROW}
        </span>
      </div>
    </Link>
  );
}

export function PluginsListPage({ plugins }: { plugins: Plugin[] }) {
  const general = plugins.filter((p) => p.kind === 'general');
  const specific = plugins.filter((p) => p.kind === 'client-specific');

  return (
    <>
      <div className="crumb p--ink" data-ground="ink">
        <nav aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <span aria-current="page">Plugins</span>
            </li>
          </ol>
        </nav>
      </div>

      <header className="mast p--ink" data-ground="ink">
        <p className="eyeless">WordPress plugins</p>
        <h1>
          WordPress plugins,
          <br />
          built to order.
        </h1>
        <p className="lead">
          When an off-the-shelf plugin gets close but not close enough, we write the one that fits.
          Here is a selection of what we have built: general tools, and plugins made for a single
          store. Ours update themselves from the WordPress admin, just like commercial plugins.
        </p>
        <div className="mast__meta">
          <div>
            <b>{plugins.length}</b>
            <span>Plugins built</span>
          </div>
          <div>
            <b>{general.length}</b>
            <span>General tools</span>
          </div>
          <div>
            <b>{specific.length}</b>
            <span>Made for one store</span>
          </div>
        </div>
      </header>

      {general.length > 0 && (
        <section className="sec p--white" data-ground="white" id="general">
          <p className="eyeless">General</p>
          <h2 className="res">Use them on any site.</h2>
          <div className="cards cards--3">
            {general.map((p) => (
              <PluginCard key={p.slug} plugin={p} />
            ))}
          </div>
        </section>
      )}

      {specific.length > 0 && (
        <section className="sec p--paper" data-ground="paper" id="client-specific">
          <p className="eyeless">Client-specific builds</p>
          <h2 className="res">Made for one store.</h2>
          <p className="lead">
            Built around how a particular shop runs, and used only on that shop. They show what a
            bespoke plugin looks like in practice; they are not available to download.
          </p>
          <div className="cards cards--3">
            {specific.map((p) => (
              <PluginCard key={p.slug} plugin={p} />
            ))}
          </div>
        </section>
      )}

      <PluginsCta />
    </>
  );
}
