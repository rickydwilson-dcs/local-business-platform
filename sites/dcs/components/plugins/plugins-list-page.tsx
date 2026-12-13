/**
 * `/plugins` — the plugin showcase index. Same r9 anatomy as `/projects`
 * (breadcrumb + `.mast`, then `.sec` bands); the chrome comes from
 * `app/(site)/layout.tsx`.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import { joinClients, type Plugin } from '@/lib/plugins';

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
        <p className="card__s">{plugin.summary}</p>
        {plugin.kind === 'client-specific' && plugin.clients.length > 0 ? (
          <p className="plug__clients">Built for {joinClients(plugin.clients)}</p>
        ) : null}
        <p className="plug__meta">Version {plugin.version}</p>
        <span className="card__link">
          Details and download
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
          Plugins we build,
          <br />
          and keep updated.
        </h1>
        <p className="lead">
          Small, single-purpose WordPress plugins written in-house. Some are general tools anyone
          can use; others were built for a specific client&rsquo;s store. All of them update from
          the WordPress admin like any commercial plugin, with one-click and automatic updates.
        </p>
        <div className="mast__meta">
          <div>
            <b>{plugins.length}</b>
            <span>Plugins</span>
          </div>
          <div>
            <b>{general.length}</b>
            <span>General tools</span>
          </div>
          <div>
            <b>{specific.length}</b>
            <span>Client builds</span>
          </div>
          <div>
            <b>GPL-2.0+</b>
            <span>Licence</span>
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
            These run on particular client stores and are tied to how those stores work. They are
            listed here for transparency and so the stores can update them the same way; they are
            not general-purpose plugins.
          </p>
          <div className="cards cards--3">
            {specific.map((p) => (
              <PluginCard key={p.slug} plugin={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
