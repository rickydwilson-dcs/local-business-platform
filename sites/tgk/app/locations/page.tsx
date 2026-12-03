import type { Metadata } from 'next';
import { LocationsIndex } from '@/components/locations/locations-index';
import { getContentItems } from '@/lib/content';
import { orderTowns } from '@/lib/footer-towns';
import { siteConfig } from '@/site.config';
import { absUrl } from '@/lib/site';
import { pageSocial } from '@/lib/seo';

export const dynamic = 'force-static';

const DESCRIPTION =
  'The Graphic Kings covers nineteen East Sussex towns and villages from Polegate, including Eastbourne, Hastings, Lewes and Bexhill-on-Sea.';

export const metadata: Metadata = {
  title: 'Areas we cover',
  description: DESCRIPTION,
  alternates: { canonical: absUrl('/locations') },
  ...pageSocial({ title: 'Areas we cover', description: DESCRIPTION, path: '/locations' }),
};

export default async function LocationsPageRoute() {
  const towns = orderTowns(siteConfig.serviceAreas, await getContentItems('locations'));
  return (
    <LocationsIndex
      towns={towns}
      baseSlug="polegate"
      imageAlt="A shopfront with The Graphic Kings signage"
    />
  );
}
