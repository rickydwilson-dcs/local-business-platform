import { createSchemaGenerators } from '@platform/core-components/lib/schema-generators';
import { absUrl } from './site';
import { businessConfig, businessType } from './business-config';
import { BRAND_LOGOS } from './assets';
import { OG_IMAGE_URL } from './seo';

export const {
  getLocalBusinessSchema,
  getWebSiteSchema,
  getBreadcrumbSchema,
  getFAQSchema,
  getServiceAreaSchema,
  getArticleSchema,
  getAggregateRatingSchema,
} = createSchemaGenerators({ absUrl, businessConfig, businessType });

export const getOrganizationSchema = getLocalBusinessSchema;

export type {
  ArticleSchemaOptions,
  AggregateRatingOptions,
} from '@platform/core-components/lib/schema-generators';

/**
 * Site-level LocalBusiness. The shared generator hard-codes `logo` to `/static/logo.png`, a file
 * this site does not have, so `logo` and `image` are overridden with the real brand assets.
 * No `aggregateRating`/`review` is emitted: the site has no real ratings to cite.
 */
export function getSiteLocalBusinessSchema(): Record<string, unknown> {
  return {
    ...getLocalBusinessSchema(),
    logo: BRAND_LOGOS.tgk.src,
    image: OG_IMAGE_URL,
  };
}

/** schema.org Service for a service page, linked to the site-level LocalBusiness by `@id`. */
export function getServiceSchema(options: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': absUrl(`${options.path}#service`),
    name: options.name,
    description: options.description,
    url: absUrl(options.path),
    serviceType: options.serviceType,
    provider: { '@id': absUrl('/#organization') },
    areaServed: businessConfig.areaServed.map((area) => ({ '@type': 'Place', name: area })),
  };
}
