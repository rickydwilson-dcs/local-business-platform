# CLAUDE.md - The Graphic Kings

Guidance for Claude Code when working with `sites/tgk`.

## Overview

The Graphic Kings (TGK) is a sign, print and vehicle-graphics business in Polegate, East Sussex,
rebranded from Mad Graphics. The site is a self-contained Next.js port of the client-approved
"Direction A" static prototype (65 pages: home, services hub, 40 service pages, areas index, 19
town pages, about, portfolio, contact). It was scaffolded from `sites/base-template` on 2026-12-03
and built from `output/sessions/2026-12/2026-12-03_tgk-build/` (read `yolo-brief.md`'s "Completed"
section and `session-wrap-up.md` first). The prototype itself lives in
`output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/` and is the source of
truth for look and copy: when the site and the prototype disagree, the prototype wins unless a
deliberate deviation is recorded in that session folder.

Package name is `tgk` (not `@platform/tgk`), so commands are `pnpm --filter tgk run <script>`. The
Vercel project is `tgk`, with root directory `sites/tgk`.

## How it is built

- **Stylesheets are ported, not Tailwind-authored.** The prototype's CSS lives in
  `app/styles/tgk.css` and `app/styles/tgk-inner.css`, using the prototype's class names verbatim,
  with literal colours replaced by theme tokens (`theme.config.ts` -> `--color-tgk-*`, aliased to
  `--tgk-*` in `app/globals.css`). `test/stylesheet-port.test.ts` checks every prototype class
  still exists and that no Tailwind class collides with a ported name. Pages use those class names;
  do not restyle them with utilities.
- **`inner.css` is scoped off the homepage.** The prototype's homepage never loaded `inner.css`,
  but the site loads both everywhere, so every selector in `tgk-inner.css` is wrapped in
  `:where(:not(.tgk-home *))` and `components/site-main.tsx` adds `tgk-home` to `<main>` on `/`
  only. The layout owns `<main id="main">`: pages must not render their own.
- **Content is MDX with Zod-validated frontmatter.** `content/services/*.mdx` (40) and
  `content/locations/*.mdx` (19) were generated from the prototype's raw-JSON files by
  `scripts/convert-prototype-content.ts` (idempotent, `--dry-run`); `content/categories.json` and
  `content/portfolio.json` feed the hub and gallery. Schemas are in `lib/content-schemas.ts`;
  `pnpm --filter tgk run validate:content` checks them and every cross-reference. `reviewFlags`
  fields stay in the data and are never rendered. Routes are `app/services/[slug]` and
  `app/locations/[slug]` with `dynamicParams = false`.
- **Fonts.** Archivo is self-hosted through `next/font/local`
  (`lib/fonts/archivo-latin-wdth-normal.woff2`, wght + wdth axes) because `next/font/google`
  cannot combine `axes` with a discrete weight. `adjustFontFallback: false` is deliberate: it lets
  glyphs the Latin subset lacks (the arrow) fall through to `system-ui` as in the prototype.
- **Images** all come from one constant, `R2_ASSET_BASE` in `lib/assets.ts`, currently
  `https://pub-a159d5c51e44442897e06986a53dda1d.r2.dev/tgk`. Objects were copied there from the
  prototype's prefix by `tools/copy-tgk-assets-to-r2.ts` (relative paths preserved: `img/web/`,
  `img/brand/`, `img/portfolio/{full,thumb}/`). Objects carry an immutable one-year cache header,
  so to change a live image upload under a new key rather than overwriting. The host must stay in
  `next.config.ts` (CSP `img-src`, `media-src`, `images.remotePatterns`).
  **Photos go through `next/image`'s optimiser, not `unoptimized`.** The originals are ~1800px JPEGs
  of 350 to 500 KB; the optimiser serves AVIF (WebP fallback) at the width the slot needs, which
  took the homepage's image payload from about 3.7 MB to about 270 KB. Every photo needs a `sizes`
  that matches its real slot width: the values live in `lib/image-sizes.ts`, with the CSS they
  mirror named beside each. Leave `sizes` off and the browser assumes a full-viewport slot. Only SVG
  logos and the portfolio's WebP thumbnails stay `unoptimized`
  (`test/image-optimisation.test.ts` enforces the list). Anything that warms or preloads a photo by
  hand must request the optimised variant (see `warmImage` in `components/home/use-case-selector.tsx`,
  which borrows `srcSet` from `getImageProps`); fetching `webImage(...)` directly downloads the
  full original and undoes the saving.
- **Shared components** for the inner pages are in `components/shared/` (breadcrumbs, FAQ list,
  quote band, ticket strip, JSON-LD emitter); page families have their own folders
  (`components/home`, `services`, `locations`, `portfolio`, `about`, `contact`).
- **No blog, projects or reviews.** Those base-template routes were removed; some shared shims
  (`lib/content.ts` blog/project loaders, `features.blog` in `site.config.ts`) still mention them.

## Canonical host

The canonical host is `www.thegraphickings.co.uk`. The apex `thegraphickings.co.uk` is a 308
redirect to it, set in the Vercel project's domain settings (not in code), so
`siteConfig.domain` is the www host and every canonical, sitemap entry, JSON-LD id and Open Graph
URL derives from it. Email addresses stay on the apex domain. Keep `NEXT_PUBLIC_SITE_URL` in
Production on the www origin as well; it feeds the API CORS header.

## Contact form, email and bot defence

`app/api/contact/route.ts` uses the shared `createContactHandler`, with `themeColors` read from the
tokens (email clients cannot read CSS variables). Both emails set snake_case `reply_to`.
`spamTagging` is on with the baseline rules and no preset (see the comment in the route for why): a likely sales pitch gets a `[SPAM?]` subject prefix and is still delivered in full. The recipient is `siteConfig.business.email`
(`office@thegraphickings.co.uk`), not an env var. Production env on the Vercel project:
`RESEND_API_KEY`, `RESEND_FROM_EMAIL` (`noreply@thegraphickings.co.uk`, on the verified Resend
domain), `NEXT_PUBLIC_SITE_URL`, and the Turnstile pair `NEXT_PUBLIC_TURNSTILE_SITE_KEY` +
`TURNSTILE_SECRET_KEY` (widget `LBP - tgk` in Cloudflare). All are Production-only; previews have no
mail key on purpose, and the Turnstile widget's hostname list does not include preview URLs. The
site key is inlined at build, so changing it needs a redeploy. Analytics renders nothing until
`NEXT_PUBLIC_GA_MEASUREMENT_ID` and the GA4/consent feature flags are set. `robots.ts` disallows
everything unless `VERCEL_ENV=production` (or a self-hosted production build with
`NEXT_PUBLIC_SITE_URL` set), so preview deployments are never indexable.

## Testing

Unit tests (`pnpm --filter tgk run test`) assert the site against the real prototype HTML offline:
shell, home, services, locations, about/portfolio text, content round-trip, tokens, CSP, contact
email payload, SEO. `e2e/fidelity.spec.ts` measures the built site against the prototype served
locally (65 pages x 3 desktop viewports with no header/section/footer taller than the viewport,
mobile overflow, every internal link, hero font, breakpoints in the compiled CSS, console/CSP).
Run it with the prototype on `:8801` and `next start -p 3100`; `scripts/fidelity-compare.ts` prints
per-route differences. Confirm the listening PID after starting either server: a stale one answers
silently. Safari/WebKit, real devices and a real-Chrome pass have not been done.

## Known gaps

- Privacy and cookie policy text is generic base-template wording, unreviewed for this business.
- Two tests in `lib/__tests__/schema.test.ts` are skipped: they assert placeholder credentials and
  an offer catalog that this site does not have. Unskip once real data exists.
- `docs/` here still holds base-template guides (`BLOG_SETUP.md`, `PROJECTS_SETUP.md`, etc.) for
  features this site does not have.
- The contact form dropped the prototype's photo upload (the handler is JSON-only) and its
  message field is required.
