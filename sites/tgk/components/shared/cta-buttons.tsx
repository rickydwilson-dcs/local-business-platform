import Link from 'next/link';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';

/** Hero action pair: red "Get a free quote" plus ghost phone button. */
export function CtaButtons({ extra }: { extra?: { label: string; href: string } }) {
  return (
    <div className="cta">
      <Link className="btn" href="/contact">
        Get a free quote
      </Link>
      {extra ? (
        <Link className="btn btn--ghost" href={extra.href}>
          {extra.label}
        </Link>
      ) : (
        <a className="btn btn--ghost" href={`tel:${PHONE_TEL}`}>
          {PHONE_DISPLAY}
        </a>
      )}
    </div>
  );
}
