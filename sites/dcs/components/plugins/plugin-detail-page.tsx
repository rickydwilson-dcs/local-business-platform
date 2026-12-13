/**
 * `/plugins/[slug]` — one plugin, shown as a piece of work: banner, headline,
 * summary and highlights. Deliberately no downloads, install steps or
 * implementation detail; the page exists to show DCS builds WordPress plugins.
 *
 * General-purpose plugins also carry `plugin.detail` (what it does, features,
 * requirements, version history, screenshots), all curated in the plugins
 * repo's `showcase.json`. Client-specific builds have none and stay brief.
 * Nothing here links to a package, checksum or update address.
 */

import Link from 'next/link';
import '@/styles/plugins.css';
import { formatPluginDate, joinClients, type Plugin, type PluginDetail } from '@/lib/plugins';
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

function ReqCell({ value, label }: { value: string; label: string }) {
  if (!value) return null;
  return (
    <div>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export function PluginDetailPage({ plugin }: { plugin: Plugin }) {
  const updated = formatPluginDate(plugin.updated);
  const clientSpecific = plugin.kind === 'client-specific';
  const clients = joinClients(plugin.clients);
  const detail = clientSpecific ? null : plugin.detail;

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
            {detail ? (
              <>
                <ReqCell value={detail.requirements.requires} label="Requires WordPress" />
                <ReqCell value={detail.requirements.tested} label="Tested up to" />
                <ReqCell value={detail.requirements.php} label="Requires PHP" />
                <ReqCell value={detail.requirements.wc} label="Requires WooCommerce" />
              </>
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

      {detail ? <PluginDetailSections plugin={plugin} detail={detail} /> : null}

      {detail ? (
        <PluginsCta
          eyebrow="Not a public download"
          heading={`Interested in ${plugin.name}?`}
          lead="This plugin isn't offered as a download. If it would help your site, get in touch and we'll talk about access."
          label="Ask about access"
        />
      ) : (
        <PluginsCta />
      )}
    </>
  );
}

function PluginDetailSections({ plugin, detail }: { plugin: Plugin; detail: PluginDetail }) {
  const { about, featureGroups, compatibility, releases, screens } = detail;
  return (
    <>
      {about ? (
        <section className="sec p--paper" data-ground="paper">
          <div className="measure">
            <p className="eyeless">About {plugin.fullName}</p>
            <h2 className="res">The problem it solves, and how.</h2>
            <h3 className="plug__h">The problem</h3>
            <p className="plug__p">{about.problem}</p>
            <h3 className="plug__h">How it works</h3>
            <p className="plug__p">{about.how}</p>
            <h3 className="plug__h">Who it&apos;s for</h3>
            <p className="plug__p">{about.audience}</p>
          </div>
        </section>
      ) : null}

      {featureGroups.length > 0 ? (
        <section className="sec p--white" data-ground="white">
          <div className="measure">
            <p className="eyeless">Features</p>
            <h2 className="res">What&apos;s in it.</h2>
            {featureGroups.map((group) => (
              <div className="plug__group" key={group.title}>
                <h3 className="plug__h">{group.title}</h3>
                <div className="detail__l">
                  {group.items.map((item) => (
                    <div key={item}>
                      {CHECK} {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {compatibility.length > 0 ? (
              <div className="plug__group">
                <h3 className="plug__h">Compatibility</h3>
                <div className="detail__l">
                  {compatibility.map((item) => (
                    <div key={item}>
                      {CHECK} {item}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {screens.length > 0 ? (
        <section className="sec p--paper" data-ground="paper">
          <div className="measure">
            <p className="eyeless">Screenshots</p>
            <h2 className="res">What it looks like.</h2>
            <div className="plug__shots">
              {screens.map((shot) => (
                <figure key={shot.src}>
                  {/* Fixed pre-sized PNG from /public. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shot.src} alt={shot.alt} loading="lazy" />
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {releases.length > 0 ? (
        <section className="sec p--white" data-ground="white">
          <div className="measure">
            <p className="eyeless">Version history</p>
            <h2 className="res">Recent releases.</h2>
            <ol className="plug__rel">
              {releases.map((rel) => (
                <li key={rel.version}>
                  <div className="plug__relhead">
                    <b>{rel.version}</b>
                    {rel.date ? <span>{formatPluginDate(rel.date)}</span> : null}
                  </div>
                  <ul>
                    {rel.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}
    </>
  );
}
