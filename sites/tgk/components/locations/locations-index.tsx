import Image from 'next/image';
import Link from 'next/link';
import type { FooterTown } from '@/components/site-footer';
import { webImage } from '@/lib/assets';
import { HERO_QUALITY, SIZES_HERO } from '@/lib/image-sizes';
import { Crumbs } from './crumbs';
import { NotCovered } from './not-covered';
import { QuoteBand } from './quote-band';

export interface LocationsIndexProps {
  towns: FooterTown[];
  /** Town that carries the `base` marker (the workshop's town). */
  baseSlug: string;
  imageAlt: string;
}

/** Prototype `locations.html` (build_inner.py "locations index"). */
export function LocationsIndex({ towns, baseSlug, imageAlt }: LocationsIndexProps) {
  return (
    <>
      <Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Areas' }]} />
      <section className="hero-split hero-split--flip">
        <div className="hero-copy-in">
          <p className="label">Areas</p>
          <h1 className="display">Where we work</h1>
          <p className="lead">
            Nineteen East Sussex towns and villages, all within reach of our workshop in Polegate.
            Pick yours.
          </p>
          <NotCovered />
          <div className="lx-base">
            <span className="label">Our base</span>
            <p>
              Unit H2, Chaucer Business Park,
              <br />
              Dittons Road, Polegate BN26
            </p>
          </div>
        </div>
        <div className="hero-pic-in stripe">
          <Image
            src={webImage('shopfront')}
            alt={imageAlt}
            width={1800}
            height={1195}
            sizes={SIZES_HERO}
            quality={HERO_QUALITY}
            priority
          />
        </div>
      </section>
      <section className="lx">
        <div className="wrap">
          <ul className="lx-towns">
            {towns.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/locations/${t.slug}`}
                  className={t.slug === baseSlug ? 'base' : undefined}
                >
                  <span>{t.name}</span>
                  <i aria-hidden="true">&rarr;</i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <QuoteBand lines={['Not on the list?', 'Ask anyway.']} />
    </>
  );
}
