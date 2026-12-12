import Image from 'next/image';
import Link from 'next/link';
import { BRAND_LOGOS } from '@/lib/assets';

export interface FooterTown {
  name: string;
  slug: string;
}

export interface KingsFamilyMember {
  name: string;
  label: string;
  href: string;
  logo: keyof typeof BRAND_LOGOS;
  alt: string;
  current?: boolean;
}

export interface LegalLink {
  label: string;
  href: string;
}

/** Routes live in app/privacy-policy and app/cookie-policy. */
export const LEGAL_LINKS: LegalLink[] = [
  { label: 'Privacy policy', href: '/privacy-policy' },
  { label: 'Cookie policy', href: '/cookie-policy' },
];

export interface SiteFooterProps {
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  addressLines: string[];
  hours: Array<{ days: string; time: string }>;
  quoteHref: string;
  towns: FooterTown[];
  instagram?: string;
  facebook?: string;
  kingsFamily: KingsFamilyMember[];
  copyright: string;
  disclaimer: string;
  builtBy?: { name: string; url: string };
  /** Defaults to the privacy and cookie policy pages. */
  legalLinks?: LegalLink[];
}

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/**
 * Prototype `<footer class="site-footer">` (index.html), styled by app/styles/tgk.css.
 * Deviations: town links go to their /locations/<slug> pages (all 19 exist now; the prototype
 * linked only Eastbourne), an Instagram link sits under the email, the legal row's right-hand
 * "Prototype. Direction A" note is replaced by the AI-imagery disclaimer, and the Kings row's
 * current-site tile drops `aria-current="page"` (it was set on every page, not just home), and
 * a privacy/cookie policy link row sits between the copyright and the disclaimer. It is a <nav>,
 * not a <span>, so the legal row's two spans keep their positions.
 */
export function SiteFooter({
  phoneDisplay,
  phoneTel,
  email,
  addressLines,
  hours,
  quoteHref,
  towns,
  instagram,
  facebook,
  kingsFamily,
  copyright,
  disclaimer,
  builtBy,
  legalLinks = LEGAL_LINKS,
}: SiteFooterProps) {
  return (
    <footer className="site-footer" id="contact">
      <div className="wrap">
        <div className="foot">
          <div className="fcol">
            <h2>Contact</h2>
            <a className="f-phone" href={`tel:${phoneTel}`}>
              {phoneDisplay}
            </a>
            <a className="f-mail" href={`mailto:${email}`}>
              {email}
            </a>
            {instagram && (
              <a className="f-mail" href={instagram} rel="noopener">
                Instagram
              </a>
            )}
            {facebook && (
              <a className="f-mail" href={facebook} rel="noopener">
                Facebook
              </a>
            )}
            <address>
              {addressLines.map((line, i) => (
                <span key={line}>
                  {line}
                  {i < addressLines.length - 1 && <br />}
                </span>
              ))}
            </address>
          </div>
          <div className="fcol">
            <h2>Opening hours</h2>
            <dl className="hours">
              {hours.map((row) => (
                <div key={row.days}>
                  <dt>{row.days}</dt>
                  <dd>{row.time}</dd>
                </div>
              ))}
            </dl>
            <Link className="f-quote" href={quoteHref}>
              Get a free quote &rarr;
            </Link>
          </div>
          <div className="fcol fcol--areas">
            <h2>Areas we cover</h2>
            <ul className="f-towns">
              {towns.map((town) => (
                <li key={town.slug}>
                  <Link href={`/locations/${town.slug}`}>{town.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="kings">
          <p className="kings-h">The Kings family</p>
          <ul>
            {kingsFamily.map((k) => {
              const logo = BRAND_LOGOS[k.logo];
              const content = (
                <>
                  <Image
                    src={logo.src}
                    alt={k.alt}
                    width={logo.width}
                    height={logo.height}
                    unoptimized={logo.src.endsWith('.svg')}
                    sizes="80px"
                  />
                  <span>{k.label}</span>
                </>
              );
              return (
                <li key={k.name}>
                  {isExternal(k.href) ? (
                    <a
                      className={k.current ? 'is-current' : undefined}
                      href={k.href}
                      rel="noopener"
                    >
                      {content}
                    </a>
                  ) : (
                    <Link className={k.current ? 'is-current' : undefined} href={k.href}>
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="legal">
          <span>&copy; {copyright}</span>
          {legalLinks.length > 0 && (
            <nav className="legal-links" aria-label="Legal">
              {legalLinks.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </nav>
          )}
          <span>{disclaimer}</span>
        </div>
        {builtBy && (
          <p className="credit">
            Website by{' '}
            <a href={builtBy.url} rel="noopener">
              {builtBy.name}
            </a>
          </p>
        )}
      </div>
    </footer>
  );
}
