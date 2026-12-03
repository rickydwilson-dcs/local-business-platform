import { Fragment } from 'react';
import Link from 'next/link';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';

export interface QuoteBandProps {
  /** Heading, one entry per line (the prototype breaks the line with `<br>`). */
  lines: string[];
}

/** The full-width red CTA band that closes every inner page. */
export function QuoteBand({ lines }: QuoteBandProps) {
  return (
    <section className="quote" aria-labelledby="quote-h">
      <div className="wrap">
        <h2 id="quote-h" className="display">
          {lines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 && <br />}
              {line}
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
