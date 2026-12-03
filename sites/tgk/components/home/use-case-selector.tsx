'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { webImage } from '@/lib/assets';
import { USE_CASES } from './home-data';

/**
 * Port of the prototype's app.js use-case selector. Every tab button carries its photo URL in
 * `data-src` (server-rendered, so the four photos are discoverable in the markup), and the other
 * three are preloaded after mount, as the prototype did.
 */
export function UseCaseSelector() {
  const [active, setActive] = useState(0);
  const current = USE_CASES[active];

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
      {USE_CASES.map((u) => (
        <link key={u.img} rel="preload" as="image" href={webImage(u.img)} />
      ))}
    </div>
  );
}
