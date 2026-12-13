/**
 * `/plugins/[slug]` — one plugin. New plugins in the live manifest appear on
 * the next revalidation without a rebuild (`dynamicParams` stays on); an
 * unknown slug is a 404.
 */

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Schema } from '@platform/core-components';
import { PluginDetailPage } from '@/components/plugins/plugin-detail-page';
import { getPlugin, getPlugins } from '@/lib/plugins';
import { absUrl } from '@/lib/site';
import { siteConfig } from '@/site.config';

export const revalidate = 3600;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getPlugins()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const plugin = await getPlugin(slug);
  if (!plugin) return { title: 'Plugin not found', robots: { index: false, follow: false } };

  const title = `${plugin.fullName} | WordPress Plugin | ${siteConfig.business.name}`;
  return {
    title,
    description: plugin.summary,
    keywords: plugin.tags,
    robots: { index: true, follow: true },
    openGraph: {
      title: plugin.fullName,
      description: plugin.summary,
      url: absUrl(`/plugins/${slug}`),
      siteName: siteConfig.business.name,
      type: 'website',
      images: [{ url: absUrl(plugin.bannerSrc), width: 1544, height: 500, alt: plugin.fullName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: plugin.fullName,
      description: plugin.summary,
      images: [absUrl(plugin.bannerSrc)],
    },
    alternates: { canonical: absUrl(`/plugins/${slug}`) },
  };
}

export default async function PluginPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const plugin = await getPlugin(slug);
  if (!plugin) notFound();

  return (
    <>
      <PluginDetailPage plugin={plugin} />
      <Schema
        org={{ name: siteConfig.business.name, url: '/', logo: '/logo.svg' }}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Plugins', url: '/plugins' },
          { name: plugin.name, url: `/plugins/${slug}` },
        ]}
        webpage={{
          '@type': 'WebPage',
          '@id': absUrl(`/plugins/${slug}#page`),
          url: absUrl(`/plugins/${slug}`),
          name: plugin.fullName,
          description: plugin.summary,
        }}
      />
    </>
  );
}
