# Session Wrap-Up: The Graphic Kings production build

**Date:** 2026-12-03
**Session folder:** output/sessions/2026-12/2026-12-03_tgk-build/
**Branch:** feature/tgk-build (not pushed)
**Status:** Completed (phases 1-7; phases 8-9 are live steps, deliberately not done)

## Goal

Port the approved Direction A prototype into a self-contained Next.js site at `sites/tgk`, pixel-faithful, ready for interactive deployment.

## What Was Done

- Scaffolded `sites/tgk` (package `tgk`) from base-template with turbo-ignore `vercel.json`, R2-scoped CSP and a CSP test.
- Ported tokens, Archivo (self-hosted wdth+wght woff2, 90,104 bytes) and both prototype stylesheets, with a class-set parity test.
- Converted 40 services, 19 locations and portfolio data to validated MDX (59 imageAlt rewrites); built all page types, contact handler, JSON-LD, sitemap (67 URLs) and robots.
- Added a Playwright fidelity harness: 65 pages x 3 viewports, mobile overflow, link, font and CSP checks, all passing.

## Key Decisions

- Mock-up tags removed, one footer disclaimer ("This site uses AI-generated imagery.") added, per the brief.
- `inner.css` rules are scoped off the homepage via a `tgk-home` class on `<main>`, because the prototype's homepage never loaded inner.css.
- `adjustFontFallback: false` on the font so the arrow glyph falls through to system-ui as in the prototype.
- Base-template blog/projects/reviews routes removed; they have no prototype counterpart.
- Contact form dropped the prototype's photo upload (handler is JSON-only); message field is now required.
- Mobile menu stays inside the header (prototype dropdown, no blur/transform); a test guards that.

## Commits

See `## Completed` in `yolo-brief.md` for the full list (`6a878cbd` through `8f88cdde`).

## Files Changed

- `sites/tgk/app/styles/tgk.css`, `tgk-inner.css`, `app/globals.css`
- `sites/tgk/app/layout.tsx`, `components/site-header.tsx`, `site-footer.tsx`
- `sites/tgk/app/api/contact/route.ts`, `components/contact/contact-form.tsx`
- `sites/tgk/lib/content-schemas.ts`, `scripts/convert-prototype-content.ts`
- `sites/tgk/e2e/fidelity.spec.ts`, `scripts/fidelity-compare.ts`

## What Was Learned / Why It Matters

A hand-ported multi-stylesheet prototype can silently restyle pages that never loaded one of the sheets; per-page stylesheet loading in the prototype has to be reproduced by scoping. Unverified and still open: real devices, Safari/WebKit, a real-Chrome pass, the live Resend payload shape (test is derived from DCS + docs, not recorded), GA ID (analytics renders nothing until set), and the privacy/cookie policy wording (generic base-template text). The two skipped schema tests need real credentials/offer-catalog data.

## Follow-On Tasks

- Phases 8-9: re-home R2 images to a production prefix, verify Resend sender, create Vercel project `tgk` via CLI, set env (Turnstile site key + secret together, Production only), DNS, `/deploy.changes`, confirm live.
- Dead-code candidates reported (not deleted): `lib/image.ts`, `lib/mdx.tsx`, `lib/analytics/types.ts`, five unreferenced CSS classes.
- Dead blog/project loaders in `lib/content.ts` and `features.blog` in `site.config.ts`.
- Confirm the contact page wording ("Saturday by appointment") and the Instagram footer link are wanted.
