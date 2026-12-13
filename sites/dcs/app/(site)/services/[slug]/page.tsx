/**
 * Service Detail Page
 * ===================
 *
 * Individual service page with MDX content rendering.
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { SiteConfigSummary } from '@platform/core-components';
import { Schema, type FAQItem, type AboutContent } from '@platform/core-components';
import { SiteServiceDetailPage } from '@/components/pages/ServiceDetailPage';
import { PluginExamples } from '@/components/plugins/plugin-examples';
import { ServiceProse } from '@/components/services/service-prose';
import { getServices, getService, getTestimonialsByService } from '@/lib/content';
import { getImageUrl } from '@/lib/image';
import { getPlugins } from '@/lib/plugins';
import { absUrl } from '@/lib/site';
import { siteConfig } from '@/site.config';
import { PHONE_DISPLAY } from '@/lib/contact-info';

/** Service frontmatter shape */
interface ServiceFrontmatter {
  title: string;
  seoTitle?: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  hero?: { heading?: string; subheading?: string; image?: string };
  heroImage?: string;
  benefits?: string[];
  faqs?: FAQItem[];
  about?: AboutContent;
}

export const dynamic = 'force-static';
export const dynamicParams = false;

type Params = { slug: string };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getService(slug);

  if (!result) {
    return {
      title: 'Service Not Found',
      description: 'The requested service could not be found.',
    };
  }

  const fm = result.frontmatter as ServiceFrontmatter;
  const title = fm.seoTitle || `${fm.title} | ${siteConfig.business.name}`;
  const description = fm.description || `Learn about our ${fm.title} services.`;
  const heroImage = fm.hero?.image || fm.heroImage;

  return {
    title,
    description,
    keywords: fm.keywords,
    robots: { index: true, follow: true },
    openGraph: {
      title: fm.title,
      description,
      url: absUrl(`/services/${slug}`),
      siteName: siteConfig.business.name,
      images: heroImage
        ? [
            {
              url: getImageUrl(heroImage),
              width: 1200,
              height: 630,
              alt: `${fm.title} - ${siteConfig.business.name}`,
            },
          ]
        : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: fm.title,
      description,
      images: heroImage ? [getImageUrl(heroImage)] : undefined,
    },
    alternates: {
      canonical: absUrl(`/services/${slug}`),
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const result = await getService(slug);

  if (!result) {
    notFound();
  }

  const fm = result.frontmatter as ServiceFrontmatter;
  // `getService()` already returns the raw MDX body, so this route no longer
  // needs `loadMdx()` — and must not use it. That factory is bound to
  // `mdx-components.tsx`'s Tailwind/solaris map, whose `li` pill and
  // `underline` anchor fight `inner-pages.css`'s bare-tag `.prose` rules.
  // `ServiceProse` is the same bare-tag renderer /blog and /projects use;
  // its header has the full reasoning.
  const mdxContent = <ServiceProse content={result.content} />;
  const testimonials = await getTestimonialsByService(slug);
  const testimonial = testimonials[0]
    ? {
        text: testimonials[0].text,
        customerName: testimonials[0].customerName,
        customerRole: testimonials[0].customerRole,
      }
    : null;

  // The plugin service shows the plugins themselves as examples of the work.
  const extraSection =
    slug === 'wordpress-plugins' ? <PluginExamples plugins={await getPlugins()} /> : null;

  const heroImage = fm.hero?.image || fm.heroImage;
  const faqs = fm.faqs || [];

  // "Home" first: `prototype/service-detail.html:82` — the crumb the
  // approved design ships, not the shared template's previous two-item form.
  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: fm.title, href: `/services/${slug}`, current: true },
  ];

  const siteSummary: SiteConfigSummary = {
    name: siteConfig.business.name,
    tagline: siteConfig.tagline,
    phone: siteConfig.business.phone,
    phoneDisplay: PHONE_DISPLAY,
    address: { city: siteConfig.business.address.city },
    cta: siteConfig.cta,
    stats: siteConfig.credentials?.stats,
  };

  const schemaNodes = (
    <Schema
      org={{
        name: siteConfig.business.name,
        url: '/',
        logo: '/logo.svg',
      }}
      breadcrumbs={[
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: fm.title, url: `/services/${slug}` },
      ]}
      service={{
        id: `/services/${slug}#service`,
        url: `/services/${slug}`,
        name: fm.title,
        description: fm.description || '',
        serviceType: fm.title,
        areaServed: siteConfig.serviceAreas,
      }}
      faqs={faqs}
    />
  );

  return (
    <SiteServiceDetailPage
      siteConfig={siteSummary}
      slug={slug}
      testimonial={testimonial}
      heroHeading={fm.hero?.heading}
      heroSubheading={fm.hero?.subheading}
      frontmatter={{
        title: fm.title,
        description: fm.description,
        badge: fm.badge,
        heroImage,
        benefits: fm.benefits,
        faqs: fm.faqs,
      }}
      mdxContent={mdxContent}
      extraSection={extraSection}
      breadcrumbs={breadcrumbItems}
      schemaNodes={schemaNodes}
    />
  );
}
