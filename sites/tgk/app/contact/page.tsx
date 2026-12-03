/**
 * Contact page. Layout from the approved prototype's contact.html; the form is a client
 * component posting to /api/contact. Details come from `siteConfig` (single source).
 */

import type { Metadata } from 'next';
import { Breadcrumbs, JsonLd } from '@/components/shared';
import { ContactForm } from '@/components/contact/contact-form';
import { siteConfig } from '@/site.config';
import { BUSINESS_EMAIL, PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact-info';
import { getBreadcrumbSchema } from '@/lib/schema';
import { pageSocial } from '@/lib/seo';
import { absUrl } from '@/lib/site';

const TITLE = 'Contact';
const DESCRIPTION =
  'Contact The Graphic Kings in Polegate, East Sussex. Call 01323 589 700 or send an enquiry for a free quote.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/contact') },
  ...pageSocial({ title: TITLE, description: DESCRIPTION, path: '/contact' }),
};

export default function ContactPage() {
  const { addressLines = [], hours = [] } = siteConfig.footer;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      <section className="ct">
        <div className="wrap two">
          <div className="ct-form">
            <p className="label">Contact</p>
            <h1 className="display">Get a free quote</h1>
            <p className="lead">
              Tell us what it is and where it&apos;s going. We&apos;ll come back to you.
            </p>
            <ContactForm />
          </div>
          <aside className="ct-side">
            <div className="ct-block">
              <h2>Call</h2>
              <a className="big" href={`tel:${PHONE_TEL}`}>
                {PHONE_DISPLAY}
              </a>
            </div>
            <div className="ct-block">
              <h2>Email</h2>
              <a className="mid" href={`mailto:${BUSINESS_EMAIL}`}>
                {BUSINESS_EMAIL}
              </a>
            </div>
            <div className="ct-block">
              <h2>Hours</h2>
              <p>
                {hours.map((h, i) => (
                  <span key={h.days}>
                    {i > 0 && <br />}
                    {h.days} {h.time.toLowerCase()}
                  </span>
                ))}
              </p>
            </div>
            <div className="ct-block">
              <h2>Find us</h2>
              <p>
                {addressLines.map((line, i) => (
                  <span key={line}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </aside>
        </div>
      </section>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Contact', url: '/contact' },
        ])}
      />
    </>
  );
}
