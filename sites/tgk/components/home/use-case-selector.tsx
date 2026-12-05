'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { webImage } from '@/lib/assets';
import { USE_CASES } from './home-data';

/**
 * Port of the prototype's app.js use-case selector. Every tab button carries its photo URL in
 * `data-src` (server-rendered, so the four photos are discoverable in the markup), and all four
 * are warmed with `new Image()` once the window has loaded, as the prototype did. Not
 * `<link rel="preload">`: Chrome warns about every preloaded image that is not used within a few
 * seconds of load, and three of the four are only shown after a click.
 */
export function UseCaseSelector() {
  const [active, setActive] = useState(0);
  const current = USE_CASES[active];

  useEffect(() => {
    const warm = () => {
      for (const u of USE_CASES) new window.Image().src = webImage(u.img);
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
            onMouseEnter={() => {
              new window.Image().src = webImage(u.img);
            }}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            {u.tab}
          </button>
        ))}
      </div>
      <div className="uc-view" role="tabpanel">
        <div className="uc-pic stripe">
          <Image
            src={webImage(current.img)}
            alt={current.alt}
            width={1800}
            height={1195}
            unoptimized
          />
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
