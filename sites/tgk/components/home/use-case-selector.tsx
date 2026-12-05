'use client';

import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { webImage } from '@/lib/assets';
import { PHOTO_QUALITY, SIZES_SELECTOR } from '@/lib/image-sizes';
import { USE_CASES } from './home-data';

/**
 * Port of the prototype's app.js use-case selector. Every tab button carries its photo URL in
 * `data-src` (server-rendered, so the four photos are discoverable in the markup), and all four
 * are warmed with `new Image()` once the window has loaded, as the prototype did. Not
 * `<link rel="preload">`: Chrome warns about every preloaded image that is not used within a few
 * seconds of load, and three of the four are only shown after a click.
 *
 * The warm-up must request the same optimised variant the visible <Image> will ask for, so it
 * borrows `srcSet`/`sizes` from `getImageProps`; warming `webImage(...)` directly would download
 * the full 450 KB JPEG original for every tab and undo the optimisation.
 */
const IMAGE_PROPS = { width: 1800, height: 1195, sizes: SIZES_SELECTOR, quality: PHOTO_QUALITY };

function warmImage(key: string, alt: string): void {
  const { props } = getImageProps({ src: webImage(key), alt, ...IMAGE_PROPS });
  const img = new window.Image();
  img.sizes = props.sizes ?? '';
  img.srcset = props.srcSet ?? '';
  img.src = props.src;
}

export function UseCaseSelector() {
  const [active, setActive] = useState(0);
  const current = USE_CASES[active];

  useEffect(() => {
    const warm = () => {
      for (const u of USE_CASES) warmImage(u.img, u.alt);
    };
    if (document.readyState === 'complete') {
      warm();
      return;
    }
    window.addEventListener('load', warm, { once: true });
    return () => window.removeEventListener('load', warm);
  }, []);

  return (
    <div className="uc">
      <div className="uc-tabs" role="tablist" aria-label="Occasions">
        {USE_CASES.map((u, i) => (
          <button
            key={u.tab}
            type="button"
            role="tab"
            aria-selected={active === i}
            data-i={i}
            data-src={webImage(u.img)}
            onClick={() => setActive(i)}
            onMouseEnter={() => warmImage(u.img, u.alt)}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            {u.tab}
          </button>
        ))}
      </div>
      <div className="uc-view" role="tabpanel">
        <div className="uc-pic stripe">
          <Image src={webImage(current.img)} alt={current.alt} {...IMAGE_PROPS} />
        </div>
        <div className="uc-kit">
          <p className="uc-h">{current.heading}</p>
          <ul>
            {current.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <Link className="btn" href="/contact">
            Plan yours
          </Link>
        </div>
      </div>
    </div>
  );
}
