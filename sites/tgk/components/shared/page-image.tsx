import Image from 'next/image';
import { webImage } from '@/lib/assets';
import { HERO_QUALITY, PHOTO_QUALITY } from '@/lib/image-sizes';

export interface PageImageProps {
  /** One of IMAGE_KEYS (content-schemas.ts). URL comes from lib/assets.ts. */
  imageKey: string;
  alt: string;
  width?: number;
  height?: number;
  /** Above-the-fold image: loads eagerly with high fetch priority. */
  priority?: boolean;
  className?: string;
}

/** A content image. Position and crop come from the parent's inner.css rule (`.sd-pic img` etc.). */
export function PageImage({
  imageKey,
  alt,
  width = 1800,
  height = 1195,
  priority = false,
  className,
}: PageImageProps) {
  return (
    <Image
      src={webImage(imageKey)}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      className={className}
      sizes="(min-width: 62rem) 50vw, 100vw"
      quality={priority ? HERO_QUALITY : PHOTO_QUALITY}
    />
  );
}
