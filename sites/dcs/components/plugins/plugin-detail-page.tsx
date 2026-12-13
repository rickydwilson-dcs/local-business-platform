/**
 * `/plugins/[slug]` — one plugin, shown as a piece of work: banner, headline,
 * summary and highlights. Deliberately no technical detail, downloads or
 * install steps; the page exists to show DCS builds WordPress plugins.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import { formatPluginDate, joinClients, type Plugin } from '@/lib/plugins';
import { PluginsCta } from './plugins-cta';

const CHECK = (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3 8.5l3.2 3.2L13 4.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function PluginDetailPage({ plugin }: { plugin: Plugin }) {
  const updated = formatPluginDate(plugin.updated);
  const clientSpecific = plugin.kind === 'client-specific';
  const clients = joinClients(plugin.clients);

  return (
    <>
      <div className="crumb p--ink" data-ground="ink">
        <nav aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/projects#plugins">Work</Link>
            </li>
            <li>
              <span aria-current="page">{plugin.name}</span>
            </li>
          </ol>
        </nav>
      </div>

      <header className="mast p--ink" data-ground="ink">
        <p className="eyeless">
          {clientSpecific ? 'Made for one store' : 'WordPress plugin'} · {plugin.fullName}
        </p>
        <h1>{plugin.headline}</h1>
        <p className="lead">{plugin.summary}</p>
        {plugin.version || updated ? (
          <div className="mast__meta">
            {plugin.version ? (
              <div>
                <b>{plugin.version}</b>
                <span>Current version</span>
              </div>
            ) : null}
            {updated ? (
              <div>
                <b>{updated}</b>
                <span>Last updated</span>
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="plug__banner">
          {/* Fixed pre-sized PNG from /public. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plugin.bannerSrc}
            alt={`${plugin.fullName}: ${plugin.headline}`}
            width={1544}
            height={500}
          />
        </div>
      </header>

      <section className="sec p--white" data-ground="white">
        <div className="measure">
          <p className="eyeless">What it does</p>
          <h2 className="res">The short version.</h2>
          <div className="detail__l">
            {plugin.highlights.map((h) => (
              <div key={h}>
                {CHECK} {h}
              </div>
            ))}
          </div>
          {clientSpecific ? (
            <p className="plug__note">
              <strong>Built for {clients || 'a single client'}; not publicly available.</strong> It
              is written around how their stores run, so it is shown here as an example of the work
              rather than offered as a download.
            </p>
          ) : (
            <p className="plug__note">
              Our plugins update themselves from the WordPress admin, just like commercial plugins.
            </p>
          )}
        </div>
      </section>

      <PluginsCta />
    </>
  );
}
