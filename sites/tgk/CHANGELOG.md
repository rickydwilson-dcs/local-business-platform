# The Graphic Kings - Changelog

Site-level history for `sites/tgk`. Platform-level changes are in the root `CHANGELOG.md`.

---

## 2026-12-04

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
