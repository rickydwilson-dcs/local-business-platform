# The Graphic Kings - Changelog

Site-level history for `sites/tgk`. Platform-level changes are in the root `CHANGELOG.md`.

---

## 2026-12-06

### Changed

- **The old Mad Graphics / Mad Group name is gone from the site**, at the client's request. The
  footer copyright reads "The Graphic Kings. All rights reserved." and the About page no longer
  says the business was renamed.
- **Three "Our work" photos removed (80 down to 77)** because they show Mad Group branding:
  `Bz3b-pqhWHw`, `BJnMjNuAU0P` and `BUKWnbuF9__` (the last is a "Design & Print" decal carrying the
  old number, not confirmed to say MAD). The files are still in R2. The prototype-comparison tests
  now allow exactly these differences.
- **Social links updated.** Instagram is `thegraphickings.co.uk`; the Facebook page is new, in the
  footer and the schema `sameAs`.

## 2026-12-05

### Performance

- **Photos are now optimised.** Every R2 photo was rendered `unoptimized` with no `sizes`, so a
  743px slot downloaded the full 1790px JPEG (350 to 500 KB each; 3.7 MB of images on the
  homepage per Lighthouse). They now go through `next/image` as AVIF (WebP fallback) at the width
  the slot needs, with `sizes` taken from the real layout (`lib/image-sizes.ts`). Measured on a
  local production build: homepage images 272 KB at 1440 wide and 262 KB at 390 wide.
- **The use-case selector warms the optimised variants**, not the originals, so switching tabs
  still makes no request.
- **No more `<link rel="preload">` on the selector photos**, which Chrome warned about in the
  console because three of the four are only shown after a click.

### Features

- **Privacy policy and cookie policy links in the footer.**

## 2026-12-04

### Features

- **Contact-form spam tagging enabled** (baseline rules, no preset). A submission that reads as a
  sales pitch gets a `[SPAM?]` prefix on the notification subject; it is still delivered in full.
  Calibrated on DCS and Colossus mail, not TGK's, so tune from real submissions.

### Fixes

- **`CSRF_SECRET` was missing on the Vercel project**, so each serverless instance signed CSRF
  tokens with its own random secret and a token fetched on page load could be rejected by another
  instance ("Invalid CSRF token" on submit). Now set (sensitive, Production and Preview) and
  redeployed.

### Infrastructure

- **www is the canonical host.** The apex `thegraphickings.co.uk` now 308-redirects to
  `www.thegraphickings.co.uk` (Vercel project domain setting), and `siteConfig.domain` plus the
  Production `NEXT_PUBLIC_SITE_URL` were moved to www so canonicals, the sitemap and JSON-LD no
  longer point at a URL that redirects.

---

## 2026-12-03

### Features

- **New site, built from the client-approved Direction A prototype.** Scaffolded from
  `sites/base-template` and ported page for page: home, services hub and 40 service pages, areas
  index and 19 town pages, about, portfolio, contact, privacy and cookie policy. Content is
  validated MDX generated from the prototype's data; the prototype's stylesheets are ported
  verbatim onto theme tokens, with a test that every prototype class survives.
- **Fidelity checked against the prototype**: 65 pages at three desktop viewports with no
  header, section or footer taller than the viewport, no horizontal overflow at 390px, every
  internal link returning 200, and a matching hero font width and weight.
- **Contact form** through the shared handler with `reply_to` on both emails, Cloudflare
  Turnstile, and LocalBusiness, Service, FAQ and Breadcrumb JSON-LD. Sitemap lists 67 URLs.

### Deviations from the prototype

- The per-image "Illustrative mock-up" tags are removed; one footer line says "This site uses
  AI-generated imagery."
- The contact form no longer has a photo upload, and its message field is required.
- The footer links all 19 towns and Instagram, and the Clothing Kings link is a real URL.

### Infrastructure

- Images re-homed from the prototype's R2 prefix to `tgk/` (177 objects).
- Vercel project `tgk` created, linked to the monorepo with root `sites/tgk`.
