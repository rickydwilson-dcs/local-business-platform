'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';

export interface PortfolioCategory {
  slug: string;
  label: string;
}

export interface PortfolioItem {
  id: string;
  cat: string;
  caption: string;
  alt: string;
  tw: number;
  th: number;
}

export interface PortfolioVideo {
  title: string;
  src: string;
  poster: string;
  caption: string;
}

interface PortfolioGalleryProps {
  categories: PortfolioCategory[];
  items: PortfolioItem[];
  videos: PortfolioVideo[];
  /** Base URL of the portfolio image folder, with trailing slash. */
  imageBase: string;
}

/**
 * Filter chips, thumbnail grid and lightbox from the prototype's portfolio page
 * (build_portfolio_page.py). Filtering hides tiles with the `hidden` attribute (the stylesheet's
 * `.pf-grid li[hidden]`), so every tile stays in the server HTML. The lightbox is a native
 * `<dialog>` stepping through whichever tiles are currently visible.
 */
export function PortfolioGallery({ categories, items, videos, imageBase }: PortfolioGalleryProps) {
  const [filter, setFilter] = useState('all');
  const [cur, setCur] = useState(-1);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const shown = items.filter((i) => filter === 'all' || i.cat === filter);
  const counts = new Map(
    categories.map((c) => [c.slug, items.filter((i) => i.cat === c.slug).length])
  );

  const step = useCallback(
    (to: number) => {
      if (!shown.length) return;
      setCur((to + shown.length) % shown.length);
    },
    [shown.length]
  );

  useEffect(() => {
    gridRef.current?.scrollTo?.({ top: 0 });
  }, [filter]);

  const current = cur >= 0 ? shown[cur] : undefined;

  function onGridClick(ev: MouseEvent<HTMLUListElement>) {
    const a = (ev.target as HTMLElement).closest('a');
    if (!a || a.classList.contains('pf-video')) return;
    const id = a.dataset.id;
    const idx = shown.findIndex((i) => i.id === id);
    if (idx < 0) return;
    ev.preventDefault();
    setCur(idx);
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  }

  function onDialogClick(ev: MouseEvent<HTMLDialogElement>) {
    if (ev.target === dialogRef.current) dialogRef.current?.close();
  }

  function onDialogKey(ev: KeyboardEvent<HTMLDialogElement>) {
    if (ev.key === 'ArrowLeft') step(cur - 1);
    else if (ev.key === 'ArrowRight') step(cur + 1);
  }

  const total = items.length;

  return (
    <section className="pf" aria-labelledby="pf-h">
      <div className="pf-bar">
        <h1 id="pf-h" className="display">
          Our work
        </h1>
        <div className="pf-chips" role="group" aria-label="Filter by type of work">
          <button
            type="button"
            className="pf-chip"
            data-f="all"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All <span>{total}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className="pf-chip"
              data-f={c.slug}
              aria-pressed={filter === c.slug}
              onClick={() => setFilter(c.slug)}
            >
              {c.label} <span>{counts.get(c.slug)}</span>
            </button>
          ))}
          {videos.length > 0 && (
            <button
              type="button"
              className="pf-chip"
              data-f="video"
              aria-pressed={filter === 'video'}
              onClick={() => setFilter('video')}
            >
              Video <span>{videos.length}</span>
            </button>
          )}
        </div>
      </div>
      <ul className="pf-grid" id="pf-grid" ref={gridRef} onClick={onGridClick}>
        {items.map((i) => (
          <li key={i.id} data-cat={i.cat} hidden={!(filter === 'all' || i.cat === filter)}>
            <a href={`${imageBase}full/${i.id}.webp`} data-id={i.id} data-cap={i.caption}>
              <Image
                src={`${imageBase}thumb/${i.id}.webp`}
                alt={i.alt}
                width={i.tw}
                height={i.th}
                loading="lazy"
                unoptimized
              />
              <span className="pf-cap">{i.caption}</span>
            </a>
          </li>
        ))}
        {videos.map((v) => (
          <li key={v.src} data-cat="video" hidden={filter !== 'video'}>
            <a className="pf-video" href={v.src} data-cap={v.caption}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.poster} alt={v.title} loading="lazy" />
              <span className="pf-play" aria-hidden="true"></span>
              <span className="pf-cap">{v.caption}</span>
            </a>
          </li>
        ))}
      </ul>
      <dialog
        className="pf-lb"
        id="pf-lb"
        ref={dialogRef}
        aria-label="Photo viewer"
        onClick={onDialogClick}
        onKeyDown={onDialogKey}
      >
        <button
          type="button"
          className="pf-x"
          data-act="close"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
        >
          &times;
        </button>
        <button
          type="button"
          className="pf-n pf-n--p"
          data-act="prev"
          aria-label="Previous photo"
          onClick={() => step(cur - 1)}
        >
          &lsaquo;
        </button>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current ? `${imageBase}full/${current.id}.webp` : undefined}
            alt={current?.alt ?? ''}
          />
          <figcaption>{current?.caption}</figcaption>
        </figure>
        <button
          type="button"
          className="pf-n pf-n--n"
          data-act="next"
          aria-label="Next photo"
          onClick={() => step(cur + 1)}
        >
          &rsaquo;
        </button>
      </dialog>
    </section>
  );
}
