/**
 * Services Listing Page
 * =====================
 *
 * Displays all available services.
 */

import type { Metadata } from 'next';
import type { SiteConfigSummary } from '@platform/core-components';
import { Schema } from '@platform/core-components';
import { SiteServicesPage } from '@/components/pages/ServicesPage';
import { getServices } from '@/lib/content';
import { absUrl } from '@/lib/site';
import { siteConfig } from '@/site.config';
import { PHONE_DISPLAY } from '@/lib/contact-info';

export const dynamic = 'force-static';

// Title and description ported verbatim from the approved design
// (`prototype/services-list.html:5-6`) — real, settled copy, not authored
// here.
const PAGE_TITLE = `Services — ${siteConfig.business.name}`;
const PAGE_DESCRIPTION =
  'Seven services, all delivered by one person: websites, local SEO, ongoing management, online shops, custom WordPress plugins, plain-English reporting and business email.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ['services', 'web design', 'local SEO', 'website management'],
  robots: { index: true, follow: true },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: '/services',
    type: 'website',
  },
};

export default async function ServicesPage() {
  const services = await getServices();

  const siteSummary: SiteConfigSummary = {
    name: siteConfig.business.name,
    tagline: siteConfig.tagline,
    phone: siteConfig.business.phone,
    phoneDisplay: PHONE_DISPLAY,
    address: { city: siteConfig.business.address.city },
    cta: siteConfig.cta,
    stats: siteConfig.credentials?.stats,
  };

  return (
    <>
      <SiteServicesPage
        siteConfig={siteSummary}
        services={services.map((s) => ({
          slug: s.slug,
          title: s.title,
          description: s.description,
        }))}
      />

      <Schema
        org={{
          name: siteConfig.business.name,
          url: '/',
          logo: '/logo.svg',
        }}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Services', url: '/services' },
        ]}
        webpage={{
          '@type': 'CollectionPage',
          '@id': absUrl('/services#collection'),
          url: absUrl('/services'),
          name: `${siteConfig.business.name} Services`,
          description: `Professional services offered by ${siteConfig.business.name}.`,
        }}
      />
    </>
  );
}
