import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';
import { webImage } from '@/lib/assets';
import { HERO_QUALITY, PHOTO_QUALITY, SIZES_HERO } from '@/lib/image-sizes';
import type { LocationFrontmatter } from '@/lib/content-schemas';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';
import { Crumbs } from './crumbs';
import { NotCovered } from './not-covered';
import { QuoteBand } from './quote-band';

export interface LocationDetailProps {
  location: LocationFrontmatter;
  /** Resolved popular services, in frontmatter order. */
  popular: Array<{ slug: string; title: string; image: string }>;
  /** Resolved nearby towns, in frontmatter order. */
  nearby: Array<{ slug: string; name: string }>;
}

/** Prototype `location-<slug>.html` (build_inner.py location template). */
export function LocationDetail({ location, popular, nearby }: LocationDetailProps) {
  const { name } = location;
  return (
    <>
      <Crumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Areas', href: '/locations' },
          { label: name },
        ]}
      />
      <section className="loc-hero">
        <div className="loc-copy">
          <p className="label">{name} and nearby</p>
          <h1 className="display">
            Graphics and print
            <br />
            in <em>{name}</em>
          </h1>
          <p className="lead">{location.lead}</p>
          <div className="cta">
            <Link className="btn" href="/contact">
              Get a free quote
            </Link>
            <a className="btn btn--ghost" href={`tel:${PHONE_TEL}`}>
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
        <div className="loc-pic">
          <Image
            src={webImage(location.image)}
            alt={location.imageAlt}
            width={1800}
            height={1195}
            sizes={SIZES_HERO}
            quality={HERO_QUALITY}
            priority
          />
        </div>
      </section>

      <section className="sd-rel" aria-labelledby="lw-h">
        <div className="wrap">
          <h2 id="lw-h" className="display">
            What we make for {name}
          </h2>
          <div className="rel">
            {popular.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`}>
                <Image
                  src={webImage(s.image)}
                  alt=""
                  width={1800}
                  height={1195}
                  sizes="(min-width: 900px) 20vw, 50vw"
                  quality={PHOTO_QUALITY}
                />
                <span>{s.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="loc-local">
        <div className="wrap two">
          <div>
            <h2 className="display">Working in {name}</h2>
            <p className="lead">{location.local}</p>
          </div>
          <div>
            <h2 className="display">Close by</h2>
            <ul className="towns towns--sm">
              {nearby.map((n) => (
                <li key={n.slug}>
                  <Link href={`/locations/${n.slug}`}>{n.name}</Link>
                </li>
              ))}
            </ul>
            <NotCovered />
          </div>
        </div>
      </section>

      <section className="sd-faq" aria-labelledby="faq-h">
        <div className="wrap two">
          <div>
            <h2 id="faq-h" className="display">
              Questions
            </h2>
            <p className="lead">Can&apos;t see yours? Ring {PHONE_DISPLAY}.</p>
          </div>
          <div className="faqs">
            {location.faqs.map((f, i) => (
              <Fragment key={f.q}>
                <details open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <QuoteBand lines={[`${name} business?`, 'Get a quote.']} />
    </>
  );
}
