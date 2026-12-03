/** Internal route builders. Content slugs map 1:1 to routes (`[slug]` dynamic routes). */
export const serviceHref = (slug: string): string => `/services/${slug}`;
export const locationHref = (slug: string): string => `/locations/${slug}`;
