import Link from 'next/link';
import { Fragment } from 'react';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';

/**
 * Prototype `<section class="quote">`. Local copy of the shared quote band (components/shared/*
 * is owned by another agent). `lines` are rendered with a `<br>` between them.
 */
export function QuoteBand({ lines }: { lines: string[] }) {
  return (
    <section className="quote" aria-labelledby="quote-h">
      <div className="wrap">
        <h2 id="quote-h" className="display">
          {lines.map((l, i) => (
            <Fragment key={l}>
              {i > 0 && <br />}
              {l}
            </Fragment>
          ))}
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
  );
}
