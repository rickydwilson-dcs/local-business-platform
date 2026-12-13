/**
 * `/plugins` — showcase of the WordPress plugins DCS builds.
 * Data: `lib/plugins.ts` (live manifest, hourly revalidate, snapshot fallback).
 */

import type { Metadata } from 'next';
import { Schema } from '@platform/core-components';
import { PluginsListPage } from '@/components/plugins/plugins-list-page';
import { getPlugins } from '@/lib/plugins';
import { absUrl } from '@/lib/site';
import { siteConfig } from '@/site.config';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `WordPress Plugins | ${siteConfig.business.name}`,
  description:
    'WordPress plugins built in-house by Digital Consulting Services: a cookie consent banner, a WooCommerce filter, and client-specific store plugins. One-click and automatic updates from the WordPress admin.',
  robots: { index: true, follow: true },
  openGraph: {
    title: `WordPress Plugins | ${siteConfig.business.name}`,
    description: 'WordPress plugins built in-house, with one-click and automatic updates.',
    url: '/plugins',
    type: 'website',
  },
  alternates: { canonical: absUrl('/plugins') },
};

export default async function PluginsPage() {
  const plugins = await getPlugins();
  return (
    <>
      <PluginsListPage plugins={plugins} />
      <Schema
        org={{ name: siteConfig.business.name, url: '/', logo: '/logo.svg' }}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Plugins', url: '/plugins' },
        ]}
        webpage={{
          '@type': 'CollectionPage',
          '@id': absUrl('/plugins#collection'),
          url: absUrl('/plugins'),
          name: `${siteConfig.business.name} WordPress Plugins`,
          description: 'WordPress plugins built in-house by Digital Consulting Services.',
        }}
      />
    </>
  );
}
