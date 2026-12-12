import type { Metadata, Viewport } from 'next';
import './globals.css';
// Prototype stylesheet port. Imported after globals.css so it cascades over Tailwind preflight.
import './styles/tgk.css';
import './styles/tgk-inner.css';
import { siteConfig } from '@/site.config';
import { archivo } from '@/lib/fonts/archivo';
import { PHONE_DISPLAY, PHONE_TEL, BUSINESS_EMAIL } from '@/lib/contact-info';
import { getContentItems } from '@/lib/content';
import { orderTowns } from '@/lib/footer-towns';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SiteMain } from '@/components/site-main';
import { JsonLd } from '@/components/shared';
import { getSiteLocalBusinessSchema } from '@/lib/schema';
import { OG_IMAGE_ALT, OG_IMAGE_URL } from '@/lib/seo';
import { ConsentManager } from '@platform/core-components/components/analytics/ConsentManager';
import { Analytics } from '@platform/core-components/components/analytics/Analytics';
import { AnalyticsDebugPanel } from '@platform/core-components/components/analytics/AnalyticsDebugPanel';

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  // Prototype index.html <meta name="description">.
  description:
    'Vehicle graphics, signs, banners, stickers and print, designed in-house in Polegate, East Sussex. Free quotes: 01323 589 700.',
  // Canonical host. NEXT_PUBLIC_SITE_URL is not used here so a preview or local build cannot
  // emit localhost/preview URLs as canonical/OG bases.
  metadataBase: new URL(`https://${siteConfig.domain}`),
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    siteName: siteConfig.name,
    // Default share image (homepage hero). Pages that set their own `openGraph` must restate it
    // (Next replaces the object rather than merging): see `pageSocial` in lib/seo.ts.
    images: [{ url: OG_IMAGE_URL, alt: OG_IMAGE_ALT }],
  },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE_URL] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const towns = orderTowns(siteConfig.serviceAreas, await getContentItems('locations'));
  const footer = siteConfig.footer;

  return (
    <html lang="en-GB" className={archivo.variable}>
      <head>
        {/* Geo meta tags for local SEO */}
        {siteConfig.business.geo && (
          <>
            <meta name="geo.region" content="GB" />
            <meta
              name="geo.position"
              content={`${siteConfig.business.geo.latitude};${siteConfig.business.geo.longitude}`}
            />
            <meta
              name="ICBM"
              content={`${siteConfig.business.geo.latitude}, ${siteConfig.business.geo.longitude}`}
            />
          </>
        )}
      </head>
      <body>
        <JsonLd data={getSiteLocalBusinessSchema()} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader
          siteName={siteConfig.business.name}
          navigation={siteConfig.navigation.main}
          phoneDisplay={PHONE_DISPLAY}
          phoneTel={PHONE_TEL}
          cta={siteConfig.cta.primary}
        />
        <SiteMain>{children}</SiteMain>
        <SiteFooter
          phoneDisplay={PHONE_DISPLAY}
          phoneTel={PHONE_TEL}
          email={BUSINESS_EMAIL}
          addressLines={footer.addressLines ?? []}
          hours={footer.hours ?? []}
          quoteHref={siteConfig.cta.primary.href}
          towns={towns}
          instagram={siteConfig.business.socialMedia.instagram}
          facebook={siteConfig.business.socialMedia.facebook}
          kingsFamily={footer.kingsFamily ?? []}
          copyright={footer.copyright}
          disclaimer={footer.disclaimer ?? ''}
          builtBy={footer.builtBy}
        />

        <ConsentManager
          enabled={process.env.NEXT_PUBLIC_FEATURE_CONSENT_BANNER === 'true'}
          config={{
            title: 'We value your privacy',
            description:
              'We use cookies to provide a better service and understand how you use our site.',
            privacyPolicyUrl: '/privacy-policy',
            cookiePolicyUrl: '/cookie-policy',
          }}
          reloadOnConsent={false}
        />
        <Analytics
          gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}
          facebookPixelId={process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID}
          googleAdsId={process.env.NEXT_PUBLIC_GOOGLE_ADS_CUSTOMER_ID}
          debugMode={process.env.NODE_ENV === 'development'}
        />
        <AnalyticsDebugPanel enabled={process.env.NODE_ENV === 'development'} />
      </body>
    </html>
  );
}
