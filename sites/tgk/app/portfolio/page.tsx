import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Crumbs } from '@/components/about/crumbs';
import { PortfolioGallery } from '@/components/portfolio/portfolio-gallery';
import type {
  PortfolioCategory,
  PortfolioItem,
  PortfolioVideo,
} from '@/components/portfolio/portfolio-gallery';
import { R2_ASSET_BASE } from '@/lib/assets';
import { absUrl } from '@/lib/site';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Our work',
  description:
    'Photos of vehicle graphics, large format prints, stickers, print, signage and motorsport work by The Graphic Kings in East Sussex.',
  alternates: { canonical: absUrl('/portfolio') },
};

interface PortfolioFile {
  categories: PortfolioCategory[];
  items: PortfolioItem[];
  videos: PortfolioVideo[];
}

function loadPortfolio(): PortfolioFile {
  const file = path.join(process.cwd(), 'content', 'portfolio.json');
  return JSON.parse(readFileSync(file, 'utf8')) as PortfolioFile;
}

export default function PortfolioPage() {
  const { categories, items, videos } = loadPortfolio();
  return (
    <>
      <Crumbs current="Our work" />
      <PortfolioGallery
        categories={categories}
        items={items}
        videos={videos}
        imageBase={`${R2_ASSET_BASE}/img/portfolio/`}
      />
    </>
  );
}
