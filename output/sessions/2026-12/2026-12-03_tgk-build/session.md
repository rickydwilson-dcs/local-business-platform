# The Graphic Kings — production build (sites/tgk)

**Status:** Phases 1-7 completed on `feature/tgk-build` (2026-12-03, not pushed); phases 8-9 open
**Goal:** Port the approved Direction A prototype (`output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/`) into a self-contained Next.js site at `sites/tgk`, pixel-faithful, and push it live on thegraphickings.co.uk.
**Baseline commit:** `28eb8771` (prototype snapshot on `develop`).

## Decisions (Ricky, 2026-12-03)

- Martin (client) is happy with everything, including the content. The 228 `reviewFlags` / 36-question checklist are treated as cleared by the client; keep `lint_content.py` banned-claims check as a guard.
- `madgraphics.co.uk` is offline. No redirects needed.
- The AI mock-up images stay. Martin likes them. The per-image "Illustrative mock-up" tags (and the hero/services-head "Illustrative mock-ups. Real project photos to come." line) are **removed** and replaced by one footer disclaimer: "This site uses AI-generated imagery." (wording to match footer style). This is a deliberate deviation from the prototype.
- Phone 01323 589 700, office@thegraphickings.co.uk, Mon–Fri 8–5 / Sat by appointment, Unit H2 Chaucer Business Park, Dittons Road, Polegate BN26. 40 services, 19 towns. No full wraps. Never invent testimonials, prices or stats.
- Cardinal rule: on desktop every section fits within the viewport height.

## Constraints from CLAUDE.md that bite here

- Branching: develop → staging → main via `/deploy.changes`. Never push to staging/main directly.
- MDX-only content, `[slug]` routes, theme tokens only (no hex), named exports. No JS-expression props in MDX.
- Vercel project must NOT reuse `graphic-kings-proto`. `vercel.json` needs `ignoreCommand` with `turbo-ignore @platform/tgk --fallback=HEAD^1`, no `outputDirectory`. Use the `vercel` CLI for writes, not the MCP.
- CSP: gate `unsafe-eval` to development; add `img-src` and `next/image` `remotePatterns` for the R2 host; add `media-src` if video appears.
- Fonts: Archivo width axis (70% condensed display) conflicts with `next/font/google` (`axes` needs `weight: 'variable'`). Resolve first, likely `next/font/local` with a subset woff2. Check the look matches.
- Rename/new site requires `pnpm install` and a committed lockfile.
- Turnstile secret only in Production and only together with the site key.
- Prototype carries `noindex`; production must not.

## Phases

1. [x] **Scaffold.** Copy `sites/base-template` to `sites/tgk`; package name `@platform/tgk`; `vercel.json`; CSP; `turbo.json` env; lockfile.
2. [x] **Tokens + fonts.** `--tgk-*` tokens into `theme.config.ts` / `globals.css` (black `#160E0B`, surface `#241915`, red `#DD201B`, paper `#F4EFE9`, muted `#B5A9A2`). Solve the font question.
3. [x] **Design port.** Header/footer (incl. Kings family row, DCS credit), homepage sections and use-case selector, services hub, areas index, about, contact, portfolio page, `[slug]` service and location routes, all matching the prototype.
4. [x] **Content.** Copy `content/services/*.mdx`, `content/locations/*.mdx`, `categories.json`, portfolio data. Run `validate-content`. Wire Clothing Kings link (currently `#`) to the real URL.
5. [x] **Assets.** Re-home images from the prototype R2 prefix to a production prefix; update refs; confirm every URL returns 200. Real logo vector if Martin has one, else keep the trace.
6. [x] **Functionality.** Contact via `createContactHandler` + Resend (needs office@ mailbox and Resend sender verified), Turnstile (Production only), GA4 with consent, LocalBusiness/Service/FAQ/Breadcrumb JSON-LD, sitemap, robots, remove `noindex`.
7. [x] **Verify.** Playwright at 1440x900, 1280x720, 1366x640 and 390 wide against the prototype: no section taller than viewport on desktop, no horizontal overflow, all internal links resolve, compiled CSS has the expected media queries. Lighthouse on `next start`. Safari, mobile menu and keyboard checks (never done on the prototype). `pnpm --filter @platform/tgk run lint` and type-check.
8. **Deploy.** `/deploy.changes`; `gh run watch` at each push; create Vercel project via CLI; domain + DNS; hit the live URL and confirm the production deploy finished before calling it done.
9. **Close.** Update findings/checklist doc, `/wrap-up-session`, noindex or retire `graphic-kings-proto`, update memory.

## Execution

Single-site build, so no dual-model review. Convert to a YOLO brief with `/plan.to.yolo`: Sonnet agents for page and content porting, Haiku for mechanical copying. Dry-run and report counts before any live write (Vercel project, DNS, R2).

## Resolved (Ricky, 2026-12-03, later)

- DNS for thegraphickings.co.uk: Ricky has access. `office@thegraphickings.co.uk` mailbox exists (Resend sender verification still to do).
- Production Vercel project name: **`tgk`** (convention = site folder name, as `dpm-autobody`, `mad-graphics`, `dj-fox-electrical`). Verified free via `vercel project inspect tgk` (no such project).
- Instagram: https://www.instagram.com/mad_graphicssussex/ (handle is the old Mad Graphics one; use as given).

## Open items needing Ricky

- None blocking.
