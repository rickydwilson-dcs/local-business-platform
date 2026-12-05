import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { UseCaseSelector } from '@/components/home/use-case-selector';
import { SERVICE_CARDS, TOWNS, townSlug } from '@/components/home/home-data';
import { webImage } from '@/lib/assets';
import { HERO_QUALITY, PHOTO_QUALITY, SIZES_CARD, SIZES_HERO } from '@/lib/image-sizes';
import { absUrl } from '@/lib/site';
import { pageSocial } from '@/lib/seo';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';

const TITLE = 'The Graphic Kings | Vehicle graphics, signs, banners and print in East Sussex';
const DESCRIPTION =
  'Vehicle graphics, signs, banners, stickers and print, designed in-house in Polegate, East Sussex. Free quotes: 01323 589 700.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/') },
  ...pageSocial({ title: TITLE, description: DESCRIPTION, path: '/' }),
};

export default function HomePageRoute() {
  return (
    <>
      <section className="hero" aria-labelledby="h1">
        <div className="hero-copy">
          <p className="label">Polegate, East Sussex</p>
          <h1 id="h1" className="display">
            Your name,
            <br />
            <em>made to last</em>
            <br />
            the weather.
          </h1>
          <div className="cta">
            <Link className="btn" href="/contact">
              Get a free quote
            </Link>
            <a className="btn btn--ghost" href={`tel:${PHONE_TEL}`}>
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
        <div className="hero-pic">
          <Image
            src={webImage('van')}
            alt="A van with The Graphic Kings lettering"
            width={1800}
            height={1018}
            sizes={SIZES_HERO}
            quality={HERO_QUALITY}
            priority
          />
        </div>
      </section>

      <section className="ticket" aria-label="At a glance">
        <div className="wrap">
          <ul>
            <li>Free quotes</li>
            <li>In-house design</li>
            <li>UV-rated materials</li>
            <li>19 East Sussex towns</li>
          </ul>
        </div>
      </section>

      <section className="services" id="services" aria-labelledby="services-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="services-h" className="display">
              Seven things we make
            </h2>
          </div>
          <div className="cards">
            {SERVICE_CARDS.map((c) => (
              <Link key={c.n} className="card" href={`/services#c${Number(c.n)}`}>
                <span className="pic">
                  <Image
                    src={webImage(c.img)}
                    alt={c.alt}
                    width={1800}
                    height={1195}
                    sizes={SIZES_CARD}
                    quality={PHOTO_QUALITY}
                    loading="lazy"
                  />
                </span>
                <span className="cap">
                  <span className="n">{c.n}</span>
                  <h3>{c.title}</h3>
                  <span className="go" aria-hidden="true">
                    &rarr;
                  </span>
                  <p>{c.blurb}</p>
                </span>
              </Link>
            ))}
            <div className="card card--note">
              <p className="big">No full wraps</p>
              <p>Lettering, partial graphics and livery only.</p>
              <a href="https://www.theclothingkings.co.uk/" rel="noopener">
                Clothing &amp; workwear &rarr; The Clothing Kings
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="where" id="about" aria-labelledby="where-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="where-h" className="display">
              One job, whole kit
            </h2>
          </div>
          <UseCaseSelector />
        </div>
      </section>

      <section className="areas" id="areas" aria-labelledby="areas-h">
        <div className="wrap">
          <div>
            <h2 id="areas-h" className="display">
              Where we work
            </h2>
            <p className="lead">
              Nineteen East Sussex towns and villages, from our base in Polegate.
            </p>
            <Link className="more-link" href="/locations">
              All areas &rarr;
            </Link>
          </div>
          <div>
            <ul className="towns">
              {TOWNS.map((t) => (
                <li key={t}>
                  <Link href={`/locations/${townSlug(t)}`}>{t}</Link>
                </li>
              ))}
            </ul>
            <p className="not-covered">
              Not currently covering Brighton, Hove, Portslade, Rottingdean or Saltdean.
            </p>
          </div>
        </div>
      </section>

      <section className="quote" id="quote" aria-labelledby="quote-h">
        <div className="wrap">
          <h2 id="quote-h" className="display">
            Tell us what
            <br />
            needs a name on it.
          </h2>
          <div className="acts">
            <a className="phone" href={`tel:${PHONE_TEL}`}>
              {PHONE_DISPLAY}
            </a>
            <Link className="btn btn--on-red" href="/contact">
              Get a free quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
