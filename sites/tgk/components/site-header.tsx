import Image from 'next/image';
import Link from 'next/link';
import { BRAND_LOGOS } from '@/lib/assets';
import { SiteNav, type SiteNavItem } from './site-nav';

export interface SiteHeaderProps {
  siteName: string;
  navigation: SiteNavItem[];
  phoneDisplay: string;
  phoneTel: string;
  cta: { label: string; href: string };
}

/** Prototype `<header class="site-header">` (index.html), styled by app/styles/tgk.css. */
export function SiteHeader({ siteName, navigation, phoneDisplay, phoneTel, cta }: SiteHeaderProps) {
  const logo = BRAND_LOGOS.tgk;
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href="/" aria-label={`${siteName}, home`}>
          <Image
            src={logo.src}
            alt={siteName}
            width={logo.width}
            height={logo.height}
            loading="eager"
            unoptimized
          />
        </Link>
        <SiteNav items={navigation} phoneDisplay={phoneDisplay} phoneTel={phoneTel} cta={cta} />
      </div>
    </header>
  );
}
