import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Crumbs } from '@/components/about/crumbs';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';
import { webImage } from '@/lib/assets';
import { HERO_QUALITY, SIZES_ABOUT } from '@/lib/image-sizes';
import { absUrl } from '@/lib/site';
import { pageSocial } from '@/lib/seo';

const DESCRIPTION =
  'The Graphic Kings, formerly Mad Graphics: in-house design, UV-rated materials and free quotes from Polegate, East Sussex.';

export const metadata: Metadata = {
  title: 'About',
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/about') },
  ...pageSocial({ title: 'About', description: DESCRIPTION, path: '/about' }),
};

export default function AboutPage() {
  return (
    <>
      <Crumbs current="About" />
      <section className="ab-hero">
        <div className="ab-copy">
          <p className="label">About</p>
          <h1 className="display">
            Local graphics,
            <br />
            made <em>properly</em>
          </h1>
          <p className="lead">
            The Graphic Kings is the new name for Mad Graphics. Same workshop in Polegate, same
            phone number, new look. We design, make and supply vehicle graphics, signs, banners,
            stickers and print for businesses across East Sussex.
          </p>
          <div className="cta">
            <Link className="btn" href="/contact">
              Get a free quote
            </Link>
            <Link className="btn btn--ghost" href="/services">
              See what we make
            </Link>
          </div>
        </div>
        <div className="ab-pic">
          <Image
            src={webImage('design')}
            alt="A designer's desk with Graphic Kings artwork"
            width={1800}
            height={1195}
            sizes={SIZES_ABOUT}
            quality={HERO_QUALITY}
            priority
          />
        </div>
      </section>

      <section className="ab-do" aria-labelledby="ab-h">
        <div className="wrap">
          <h2 id="ab-h" className="display">
            How we work
          </h2>
          <div className="pillars">
            <article>
              <span className="n">01</span>
              <h3>Designed here</h3>
              <p>
                Our own artwork team, so the design and the making happen under one roof and nothing
                gets lost in between.
              </p>
            </article>
            <article>
              <span className="n">02</span>
              <h3>Made to last</h3>
              <p>UV-rated materials, chosen for where the job will live, indoors or out.</p>
            </article>
            <article>
              <span className="n">03</span>
              <h3>Local</h3>
              <p>
                Based at Chaucer Business Park in Polegate, working with businesses across nineteen
                East Sussex towns and villages.
              </p>
            </article>
            <article>
              <span className="n">04</span>
              <h3>Free quotes</h3>
              <p>Tell us what you need and we&apos;ll quote for it, at no charge.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="ab-kings" aria-labelledby="k-h">
        <div className="wrap">
          <div className="k-head">
            <h2 id="k-h" className="display">
              One family of Kings
            </h2>
            <p className="lead">
              We&apos;re one of three sister companies. Each does its own thing well.
            </p>
          </div>
          <div className="k-cards">
            <Link className="k k--red" href="/">
              <span className="k-dot" aria-hidden="true"></span>
              <h3>The Graphic Kings</h3>
              <p>Vehicle graphics, signs, banners and print. You are here.</p>
            </Link>
            <a className="k k--blue" href="https://www.thetapekings.co.uk/" rel="noopener">
              <span className="k-dot" aria-hidden="true"></span>
              <h3>The Tape Kings</h3>
              <p>Our sister company&apos;s online tape shop.</p>
              <span className="go">Visit &rarr;</span>
            </a>
            <a className="k k--yellow" href="https://www.theclothingkings.co.uk/" rel="noopener">
              <span className="k-dot" aria-hidden="true"></span>
              <h3>The Clothing Kings</h3>
              <p>Our sister company for clothing and workwear.</p>
              <span className="go">Visit &rarr;</span>
            </a>
          </div>
        </div>
      </section>

      <section className="quote" aria-labelledby="quote-h">
        <div className="wrap">
          <h2 id="quote-h" className="display">
            Want to know
            <br />
            more? Ask us.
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
