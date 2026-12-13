/**
 * `/plugins/[slug]` — one plugin: masthead + banner, what it does, facts and
 * download, install/update help, changelog.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import { formatPluginDate, joinClients, type Plugin } from '@/lib/plugins';
import { parseReadme } from '@/lib/plugin-readme';
import { PluginBlocks, PluginProse } from './plugin-prose';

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

const RECENT = 5;

export function PluginDetailPage({ plugin }: { plugin: Plugin }) {
  const updated = formatPluginDate(plugin.updated);
  const clientSpecific = plugin.kind === 'client-specific';
  const recent = plugin.changelog.slice(0, RECENT);
  const older = plugin.changelog.slice(RECENT);

  return (
    <>
      <div className="crumb p--ink" data-ground="ink">
        <nav aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/plugins">Plugins</Link>
            </li>
            <li>
              <span aria-current="page">{plugin.name}</span>
            </li>
          </ol>
        </nav>
      </div>

      <header className="mast p--ink" data-ground="ink">
        <p className="eyeless">{clientSpecific ? 'Client-specific build' : 'WordPress plugin'}</p>
        <h1>{plugin.fullName}</h1>
        <p className="lead">{plugin.summary}</p>
        {clientSpecific && plugin.clients.length > 0 ? (
          <p className="plug__clients" style={{ marginTop: 12 }}>
            Built for {joinClients(plugin.clients)}
          </p>
        ) : null}
        <div className="mast__meta">
          <div>
            <b>{plugin.version}</b>
            <span>Current version</span>
          </div>
          {plugin.requires ? (
            <div>
              <b>WP {plugin.requires}+</b>
              <span>Requires</span>
            </div>
          ) : null}
          {plugin.requiresPhp ? (
            <div>
              <b>PHP {plugin.requiresPhp}+</b>
              <span>Requires</span>
            </div>
          ) : null}
          {updated ? (
            <div>
              <b>{updated}</b>
              <span>Updated</span>
            </div>
          ) : null}
        </div>
        <div className="plug__banner">
          {/* Fixed pre-sized PNG from /public. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={plugin.bannerSrc} alt={`${plugin.fullName} banner`} width={1544} height={500} />
        </div>
      </header>

      <section className="sec p--white" data-ground="white">
        <div className="measure">
          <p className="eyeless">What it does</p>
          <h2 className="res">About {plugin.name}.</h2>
          <PluginProse text={plugin.description} />
        </div>
      </section>

      <section className="sec p--paper" data-ground="paper" id="download">
        <div className="measure">
          <p className="eyeless">Download</p>
          <h2 className="res">Get version {plugin.version}.</h2>
          <dl className="plug__facts">
            <dt>Version</dt>
            <dd>{plugin.version}</dd>
            {plugin.requires ? (
              <>
                <dt>Requires WordPress</dt>
                <dd>{plugin.requires} or later</dd>
              </>
            ) : null}
            {plugin.tested ? (
              <>
                <dt>Tested up to</dt>
                <dd>{plugin.tested}</dd>
              </>
            ) : null}
            {plugin.requiresPhp ? (
              <>
                <dt>Requires PHP</dt>
                <dd>{plugin.requiresPhp} or later</dd>
              </>
            ) : null}
            {plugin.license ? (
              <>
                <dt>Licence</dt>
                <dd>{plugin.license}</dd>
              </>
            ) : null}
            {updated ? (
              <>
                <dt>Updated</dt>
                <dd>{updated}</dd>
              </>
            ) : null}
            {plugin.sha256 ? (
              <>
                <dt>SHA-256</dt>
                <dd className="plug__sha">{plugin.sha256}</dd>
              </>
            ) : null}
          </dl>
          {plugin.zip ? (
            <div className="plug__cta">
              <a className="btn" href={plugin.zip} download>
                Download {plugin.slug}-{plugin.version}.zip
                {ARROW}
              </a>
            </div>
          ) : null}
          {clientSpecific ? (
            <p className="plug__note">
              This plugin was built for {joinClients(plugin.clients) || 'specific client stores'}{' '}
              and depends on how those stores are set up. It is published so those sites can update
              it; it will not be useful on other sites.
            </p>
          ) : null}

          <div className="prose" style={{ marginTop: 'clamp(36px,5vh,56px)' }}>
            <h3>Install</h3>
            <ul>
              <li>In WordPress, go to Plugins → Add New → Upload Plugin and choose the zip.</li>
              <li>
                Activate it. If you are replacing an older copy, WordPress offers &ldquo;Replace
                current with uploaded&rdquo;.
              </li>
            </ul>
            <h3>Updates</h3>
            <ul>
              <li>
                Once installed, new versions show under Dashboard → Updates and on the Plugins
                screen, with an <strong>Update now</strong> link and a changelog under &ldquo;View
                details&rdquo;.
              </li>
              <li>
                Switch on <strong>Enable auto-updates</strong> next to the plugin on the Plugins
                screen to have WordPress install new versions for you.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {plugin.changelog.length > 0 && (
        <section className="sec p--white" data-ground="white" id="changelog">
          <div className="measure">
            <p className="eyeless">Changelog</p>
            <h2 className="res">What changed.</h2>
            <div className="plug__log">
              {recent.map((c) => (
                <div key={c.version} className="prose">
                  <h3>{c.version}</h3>
                  <PluginBlocks blocks={parseReadme(c.notes)} headingLevel={4} />
                </div>
              ))}
            </div>
            {older.length > 0 && (
              <details className="plug__older">
                <summary>
                  Show {older.length} older {older.length === 1 ? 'version' : 'versions'}
                </summary>
                <div className="plug__log" style={{ marginTop: 0 }}>
                  {older.map((c) => (
                    <div key={c.version} className="prose">
                      <h3>{c.version}</h3>
                      <PluginBlocks blocks={parseReadme(c.notes)} headingLevel={4} />
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        </section>
      )}
    </>
  );
}
