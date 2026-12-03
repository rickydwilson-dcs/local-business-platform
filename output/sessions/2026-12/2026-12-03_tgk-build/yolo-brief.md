# YOLO Implementation Brief: The Graphic Kings production site (`sites/tgk`)

**Branch:** feature/tgk-build (created from `develop`, the project's base branch per root CLAUDE.md)
**Session spec:** output/sessions/2026-12/2026-12-03_tgk-build/yolo-brief.md (plan: `session.md` in the same folder)
**Mode:** Autonomous execution — coordinate all phases, delegate implementation to sub-agents, verify after each, STOP on error
**Orchestrator model:** sonnet — coordinator only; per-phase `**Model:**` tiers attach to delegated sub-agents and are independent of this

---

## Context

**Plan source:** Claude independent plan (`session.md` — no Codex review; single-site build, so none was run)

Mad Graphics is rebranding as The Graphic Kings. The client (Martin) approved Direction A, a static HTML prototype with 65 pages, and wants it built exactly as is and pushed live. This brief ports that prototype into a self-contained Next.js site at `sites/tgk` (phases 1–7, on the feature branch, never pushed). The live-system steps (R2 re-homing, Resend sender, Vercel project, DNS, promotion) are **out of scope for this autonomous session** and are done interactively afterwards (see "Out of scope").

Implement the plan exactly as specified below. It had no second-model review, so hold to the gates all the more.

**Source of truth (prototype):** `output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/` — referred to below as `$PROTO`. It holds `index.html`, `services.html`, `locations.html`, `about.html`, `contact.html`, `portfolio.html`, `styles.css`, `inner.css`, `app.js`, `build_inner.py`, `build_content.py`, `lint_content.py`, `NOTES.md`, and `content/` (`services/*.mdx` x40, `locations/*.mdx` x19, `categories.json`, `portfolio.json`, `portfolio-captions.tsv`, `STYLE.md`). Ignore `use-cases-options.*` (record of alternatives) and the generated `service-*.html` / `location-*.html` (outputs of `build_inner.py`; port from the content files and the generator's templates instead).

**Decisions already made (do not revisit):**

- Client approved the design and the content. The `reviewFlags` in the content files are cleared; keep `lint_content.py`'s banned-claims check as a guard.
- AI mock-up images stay. The per-image "Illustrative mock-up" tags and the "Illustrative mock-ups. Real project photos to come." lines are **removed**, replaced by ONE footer disclaimer: "This site uses AI-generated imagery." This is a deliberate deviation from the prototype. Rewrite any `imageAlt` that starts "Illustrative mock-up:" to plain descriptive alt text.
- madgraphics.co.uk is offline: no redirects.
- Contact: phone 01323 589 700, office@thegraphickings.co.uk, Mon–Fri 8am–5pm / Sat by appointment / Sun closed, Unit H2 Chaucer Business Park, Dittons Road, Polegate, East Sussex BN26. Instagram: https://www.instagram.com/mad_graphicssussex/. Domain thegraphickings.co.uk. Footer credit: "Website by Digital Consulting Services Limited" linking to https://www.digitalconsultingservices.co.uk.
- 40 services, 19 towns, no full wraps, never invent testimonials/prices/stats. Cardinal rule: on desktop every section fits within the viewport height.

---

## Model Tiers

| Tier   | Alias    | Cost (in/out per MTok) | Use for                                                                                             |
| ------ | -------- | ---------------------- | --------------------------------------------------------------------------------------------------- |
| Opus   | `opus`   | $4 / $20               | Phases with >5 interdependent files, architectural rewrites, judgment calls not covered by the spec |
| Sonnet | `sonnet` | $2 / $10               | Standard implementation — file edits, feature wiring, most phases                                   |
| Haiku  | `haiku`  | $0.10 / $0.50          | Mechanical tasks: find-replace, import additions, grep checks, content validation                   |

Default orchestrator: **sonnet**. Default sub-agent: **sonnet** unless the task is clearly mechanical (→ haiku) or requires deep cross-file reasoning (→ opus).

(Rates copied from the `/plan.to.yolo` template, not re-verified against the vendor's pricing page — treat the cost estimate as indicative.)

## Delegation Model

The orchestrator is a **coordinator, not an implementer**. Its job is: read this brief,
sequence the phases, dispatch sub-agents, run verification gates, make commits, and write
the final report. It does **not** implement phase work inline by default.

**Every phase's implementation work is delegated to one or more `Task` sub-agents**, each
spawned at the phase's `**Model:**` tier. The model annotation _is_ the sub-agent's model —
it is meaningless unless the work is delegated, because the orchestrator cannot change its
own running model. A `**Model:** haiku` phase executed inline runs at full orchestrator
cost and consumes orchestrator context; delegating it keeps that work in the sub-agent and
returns only a short summary.

**Inline exception.** The orchestrator may implement a phase inline ONLY when the work is
tightly cross-coupled and correctness-critical — e.g. a deterministic engine spanning many
interdependent files with exact golden vectors — where round-tripping through a sub-agent
would lose essential context. When taken, the phase MUST declare
`**Execution:** inline (exception) — <one-line rationale>`. This is the exception, not the
default; prefer delegation whenever the work is separable.

The orchestrator's own model (set by the launch command) is **independent** of the phase
tiers. Opus orchestrating while individual phases delegate to haiku/sonnet sub-agents is
expected and correct — the orchestrator coordinates; the tiers attach to sub-agents.

---

## Project rules every sub-agent prompt MUST include

Paste this block into every sub-agent prompt (sub-agents do not see this brief):

> - Repo: `/Users/rickywilson/Sites/local-business-platform` (pnpm + Turborepo monorepo, Next.js, Tailwind, MDX). Work only inside `sites/tgk/` and the files your phase names. Never touch other sites, `packages/`, `sites/mad-graphics`, or the unrelated uncommitted changes (`docs-site/`, `output/sessions/2026-11/2026-11-22_ka-exporters-prototype/`). Never run `git add -A`/`git add .`; stage explicit paths.
> - Theme tokens only: no hardcoded hex in components, no inline styles, no CSS-in-JS. Named exports only (default exports only where Next requires: page/layout/loading/error/not-found/mdx-components).
> - MDX-only content with dynamic `[slug]` routes. Never create per-page static files or centralized TS data files. **Never put JS-expression props in MDX** (`next-mdx-remote` strips them silently); use string attributes or children.
> - Never use Tailwind `theme()` in plain CSS; use `var(--…)`. Never use `rem` in arbitrary breakpoint variants (`min-[56rem]:`): use px. Never nest a `fixed inset-0` mobile nav inside an ancestor with `backdrop-filter` or `transform`.
> - A hand-authored class name must not collide with one a loaded Tailwind plugin emits (notably `.prose` from `@tailwindcss/typography`); check the ported CSS and drop the plugin for this site if it collides.
> - Never put `font-variant-numeric: tabular-nums` (or a mono face) on a figure containing a thousands comma. Phone numbers are fine.
> - Production builds use `next build --webpack`. CSP `script-src` must gate `'unsafe-eval'` to `NODE_ENV === 'development'`. Add `media-src` and any image host to the CSP and to `images.remotePatterns` if used.
> - Do not invent facts, testimonials, prices, statistics or claims. Take copy from the prototype content files verbatim.
> - Read every file before editing. Make minimal changes. Report back: files created/changed, commands run, the verdict line, anything you could not do.

---

## Pre-flight

```bash
cd /Users/rickywilson/Sites/local-business-platform
git checkout develop && git pull
git status --short                       # expect ONLY the unrelated docs-site/ and ka-exporters entries plus output/sessions/2026-12/2026-12-03_tgk-build/ — carry them, never stage them
git checkout -b feature/tgk-build
pnpm --filter ./sites/dpm-autobody run type-check   # sanity: the monorepo toolchain works (must be clean)
lsof -i :8800 -sTCP:LISTEN || true       # prototype server port used in Phase 7 (do not kill anything you did not start)
# Commit the spec and brief so the feature branch carries them
git add output/sessions/2026-12/2026-12-03_tgk-build/session.md output/sessions/2026-12/2026-12-03_tgk-build/yolo-brief.md
git commit -m "docs(tgk): build session spec and YOLO brief

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

Toolchain detected from the repo: pnpm (lockfile), Turborepo, per-site scripts `type-check` (`tsc --noEmit`), `lint` (`eslint .`), `test` (`vitest run`), `validate:content`, `build` (`next build --webpack`), `test:e2e:smoke` (Playwright). Replace `$PKG` below with the workspace name Phase 1 records in `sites/tgk/package.json`.

---

## Phase 1: Scaffold `sites/tgk` from base-template

**Goal:** A buildable, empty-content `sites/tgk` with TGK identity, correct Vercel config, CSP and turbo wiring.
**Model:** sonnet — standard copy-and-configure across a handful of config files
**Execution:** delegate to 1 sonnet sub-agent
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** n/a — no external-data surface (scaffold/config). The CSP is asserted instead by `sites/tgk/test/csp.test.ts`, modelled on `sites/dcs/test/csp.test.ts`, which imports the real `headers()` from `next.config.ts` and asserts the emitted string in `development` and `production`.
- **(b) Invariant on real data:** `git ls-files -ci --exclude-from=.vercelignore -- sites packages tools` prints nothing; `sites/tgk/vercel.json` contains the `ignoreCommand` and no `outputDirectory`; production CSP has no `unsafe-eval`.
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** `pnpm install` changes anything other than adding the new workspace (report the lockfile diff stat); type-check red; `base-template` content or "Base Template" strings remain in `sites/tgk`; 0 files copied.

Steps for the sub-agent:

1. Copy `sites/base-template` to `sites/tgk`, **excluding** `node_modules`, `playwright-report`, `test-results`, `*.tsbuildinfo`, `.next`, `newrelic_agent.log`. Use `sites/dpm-autobody` (newest site) as the reference for `vercel.json`, `next.config.ts` CSP and `package.json`.
2. Set the package name following the convention in the sibling sites' `package.json` files and record it; replace "Base Template"/business placeholders with The Graphic Kings in `site.config.ts` (name "The Graphic Kings", domain thegraphickings.co.uk, phone, email, hours, address above, Instagram URL, `businessType` appropriate for a sign/print shop — pick the closest schema.org type and say which).
3. `vercel.json`: copy DPM's, with `"ignoreCommand": "cd ../.. && npx turbo-ignore $PKG --fallback=HEAD^1"` and **no** `outputDirectory`.
4. `next.config.ts`: CSP with `unsafe-eval` gated to development, `img-src` and `images.remotePatterns` for `pub-a159d5c51e44442897e06986a53dda1d.r2.dev` (the current prototype R2 host; Phase 8 may change the key prefix, not the host), `media-src 'self'` plus that host.
5. Add every env var the site reads that affects build output to `turbo.json`'s `env` array (check what base-template/DPM add).
6. Empty out `content/` of base-template material (keep directory structure the loaders need). Do not delete shared factories or tests that still apply.
7. `pnpm install` from the repo root; commit the updated `pnpm-lock.yaml`.
8. Add `test/csp.test.ts` as described.

```bash
# Verification gate — STOP if this fails
cd /Users/rickywilson/Sites/local-business-platform
test -f sites/tgk/vercel.json && grep -q turbo-ignore sites/tgk/vercel.json && ! grep -q outputDirectory sites/tgk/vercel.json
! grep -rIl "Base Template\|base-template" sites/tgk --include=*.ts --include=*.tsx --include=*.json --include=*.mdx --exclude-dir=node_modules | grep .
test -z "$(git ls-files -ci --exclude-from=.vercelignore -- sites packages tools)"
pnpm --filter $PKG run type-check
pnpm --filter $PKG run test
```

```bash
git add sites/tgk pnpm-lock.yaml turbo.json
git commit -m "feat(tgk): scaffold sites/tgk from base-template

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 2: Tokens and fonts

**Goal:** TGK design tokens in the theme system and Archivo (with the width axis the display type needs) loaded without a punitive weight, matching the prototype's type.
**Model:** sonnet — token mapping plus one font-loading judgment call, a few files
**Execution:** delegate to 1 sonnet sub-agent
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** `sites/tgk/test/tokens.test.ts` asserts the resolved `theme.config.ts` token values equal the prototype's `:root` custom properties parsed from the real `$PROTO/styles.css` (offline, <5s).
- **(b) Invariant on real data:** every `--tgk-*` variable declared in `$PROTO/styles.css` `:root` has a token with the same value (count > 0); no hex literal in `components/` or `app/` outside `theme.config.ts`/CSS token declarations.
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** any prototype token missing or different; 0 tokens compared; font weight/width not applied in a rendered check (below).

Steps:

1. Parse `:root` tokens from `$PROTO/styles.css` (known: black `#160E0B`, surface `#241915`, line `#5A4B44`, red `#DD201B`, paper `#F4EFE9`, white, muted `#B5A9A2`; read the file for the rest, plus spacing/radius/wrap). Map them into `theme.config.ts` so they surface as CSS variables and Tailwind utilities (`bg-brand-primary` style), following how DPM/DCS did it.
2. **Fonts.** The prototype uses Archivo variable (wght + wdth; headings ~70% width, heavy; body 100%). `next/font/google` cannot combine `axes` with discrete `weight` (hard build error) and `weight: 'variable'` ships the whole axis. Evaluate in this order and record the choice and byte sizes in the commit message: (i) `next/font/local` with a self-hosted, subsetted (Latin) variable woff2 containing the `wdth` and `wght` axes — source it from `@fontsource-variable/archivo` if it ships a wdth build (verify, do not assume), else the Google Fonts file; (ii) if impossible, `next/font/google` `weight: 'variable'` with `axes: ['wdth']`. Whatever is chosen, list the weights actually used (grep `font-weight`/`font-(…)` in `$PROTO/*.css`) so unneeded range is not downloaded where the loader allows it.
3. Prove the font works: start `next build` is NOT required here; instead write the Phase 7 check to measure computed `font-stretch`/`font-weight` on the hero `h1`. For this phase, assert the font file exists and the loader config type-checks.

```bash
# Verification gate — STOP if this fails
pnpm --filter $PKG run type-check
pnpm --filter $PKG run test -- tokens
! grep -rEn "#[0-9A-Fa-f]{6}\b" sites/tgk/components sites/tgk/app --include=*.tsx | grep -v "globals.css" | grep .
```

```bash
git add sites/tgk
git commit -m "feat(tgk): theme tokens and Archivo font loading

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 3: Content conversion and loaders

**Goal:** All 40 services, 19 locations, categories and portfolio data in `sites/tgk/content/` as real MDX with YAML frontmatter, validated by Zod schemas, with the "Illustrative mock-up" wording removed from alt text.
**Model:** sonnet — scripted transform plus schema and loader wiring; judgment on schema shape
**Execution:** delegate to 1 sonnet sub-agent
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** `sites/tgk/test/content-roundtrip.test.ts` loads each converted file and deep-equals the parsed frontmatter against the original JSON in `$PROTO/content/**` (the real prototype content is the fixture), with only the declared `imageAlt` rewrite allowed to differ.
- **(b) Invariant on real data:** 40 service files + 19 location files + categories + portfolio; every `category` resolves to a `categories.json` slug; every `children` slug resolves to a service file; every `image` key resolves to a known image; no `imageAlt` or any string contains "Illustrative mock-up"; `python3 $PROTO/lint_content.py` banned-claims check still passes on the converted copy (its single known hedge hit — safety-signs FAQ wording "compliant" — is deliberate and allowed).
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** converted count != 40/19; any unresolved slug or image key; schema validation failure; 0 files converted.

Steps:

1. Read `$PROTO/content/STYLE.md`, `build_content.py` (to see how fields are consumed) and one service and one location file to learn the schema.
2. Write a one-off conversion script (keep it at `sites/tgk/scripts/convert-prototype-content.ts`, committed, idempotent) that turns each raw-JSON `.mdx` into `---\n<yaml>\n---\n` MDX. Do not hand-edit generated files. Preserve all fields, including `reviewFlags` (keep them in the data, never render them).
3. The rewrite for `imageAlt`: strip a leading "Illustrative mock-up: " and capitalise the remainder; log every rewritten alt (count in the verdict).
4. Zod schemas and `scripts/validate-content.ts` for these types, following the site pattern; wire the loaders via the shared `createMdxLoader`/content-loader factories (do not write content-specific loaders).
5. Copy `categories.json`, `portfolio.json`, `portfolio-captions.tsv` as needed by the portfolio page.

```bash
# Verification gate — STOP if this fails
pnpm --filter $PKG run type-check
pnpm --filter $PKG run validate:content
pnpm --filter $PKG run test -- content-roundtrip
test "$(ls sites/tgk/content/services/*.mdx | wc -l)" -eq 40
test "$(ls sites/tgk/content/locations/*.mdx | wc -l)" -eq 19
! grep -rIl "Illustrative mock-up" sites/tgk/content | grep .
```

```bash
git add sites/tgk
git commit -m "feat(tgk): convert prototype content to validated MDX

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 4: Design shell — layout, header, footer, stylesheet port

**Goal:** The shared shell and the prototype's CSS ported faithfully, so every page built in Phase 5 inherits the exact look. Includes the footer AI-imagery disclaimer.
**Model:** opus — the stylesheet port and shell are tightly interdependent (global CSS, layout, header, footer, mobile nav, root metadata) and set the fidelity of everything after
**Execution:** delegate to 1 opus sub-agent
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** `sites/tgk/test/shell.test.tsx` renders `Header` and `Footer` and asserts against the real prototype header/footer text extracted from `$PROTO/index.html` (nav labels and hrefs, phone, email, hours, address, Instagram link, Kings-family links, DCS credit, disclaimer) — offline.
- **(b) Invariant on real data:** every CSS class selector defined in `$PROTO/styles.css` and `inner.css` exists in the ported stylesheets (set difference empty, count > 0); the footer contains the exact text "This site uses AI-generated imagery."; no "Illustrative mock-up" string anywhere in `sites/tgk`.
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** any prototype class missing; plugin class collision unresolved (`.prose` etc.); a `rem` arbitrary breakpoint variant; mobile nav nested inside a `backdrop-filter`/`transform` ancestor; type-check or lint red.

Steps:

1. Read `$PROTO/styles.css`, `inner.css`, `app.js`, `index.html` (header, footer, structure), `NOTES.md`.
2. Port `styles.css` + `inner.css` into the site's stylesheet(s) (e.g. `app/globals.css` plus `app/styles/*.css` imported from the layout), **replacing literal colours/fonts with the Phase 2 token variables** and preserving every rule, breakpoint and the viewport-fit sizing (`calc`/`vh`/`lvh` logic). Use `lvh` not `svh` for full-cover sections. Phase 5 agents will NOT edit these files, so port all of it here.
3. Collision check: grep ported selectors against classes emitted by loaded Tailwind plugins (`.prose`, `.container`, etc.). If `@tailwindcss/typography` collides, remove it from this site's config and add a guard test like `sites/dcs/test/tailwind-typography-absent.test.ts`.
4. Preflight vs the prototype's reset: confirm Tailwind's preflight does not alter the look; fix at the source (not with override sheets).
5. Build `app/layout.tsx` (metadata base, fonts, header, footer, skip link), `Header` (desktop nav + a mobile menu client component that is a **sibling** of the header, never nested in a blurred/transformed ancestor), `Footer` (contact/hours/areas, Kings-family logo row with links to thetapekings.co.uk and theclothingkings.co.uk — the Clothing Kings link must be a real URL, not `#` — Instagram, DCS credit, and the new AI-imagery disclaimer line styled like the other footer fine print).
6. Port `app.js` behaviour (the homepage use-case selector, menu) as small client components in Phase 5's homepage work; here only the menu.
7. Brand images: logos/favicons from the prototype R2 URLs for now (`.../assets/img/brand/…`); favicons per Next conventions (`app/icon.png`, `apple-icon.png`, `favicon.ico`) — copy the files from `output/.../prototype/assets/img/brand/` locally (they are gitignored there but exist on this machine; if absent, STOP and report rather than inventing).

```bash
# Verification gate — STOP if this fails
pnpm --filter $PKG run type-check
pnpm --filter $PKG run lint
pnpm --filter $PKG run test -- shell
! grep -rIn "Illustrative mock-up" sites/tgk --exclude-dir=node_modules --exclude-dir=.next | grep .
! grep -rEn "min-\[[0-9.]+rem\]|max-\[[0-9.]+rem\]" sites/tgk/app sites/tgk/components | grep .
```

```bash
git add sites/tgk
git commit -m "feat(tgk): design shell, stylesheet port, header and footer

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 5: Pages

**Goal:** Every page type from the prototype, in the site, fed by the Phase 3 content.
**Model:** sonnet — standard page wiring against a finished shell and stylesheet
**Execution:** delegate to 4 sonnet sub-agents in one message (disjoint files; see groups)
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** `sites/tgk/test/pages-text.test.ts` renders each page type with real content and asserts the visible headline/lead text equals the prototype's generated HTML (`$PROTO/service-van-graphics.html`, `location-eastbourne.html`, `index.html`, `services.html`, `locations.html`, `about.html`, `contact.html`, `portfolio.html`) — offline.
- **(b) Invariant on real data:** `generateStaticParams` yields exactly 40 service and 19 location slugs; every internal `href` in rendered output resolves to a generated route; no `reviewFlags` text appears in rendered HTML; zero "Illustrative mock-up" strings.
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** static params count != 40/19; any dangling internal link; any page missing; type-check or lint red.

Four sub-agents (single message), each told it may NOT edit global/shared stylesheets, layout, header or footer (report needed changes to the orchestrator instead):

- **A — Home:** `app/page.tsx` plus home section components and the use-case selector client component (port `app.js`; the four selector photos must be referenced so they are discoverable, not only in JS strings). Remove the hero/services-head mock-up lines and per-image tags.
- **B — Services:** `app/services/page.tsx` (hub with category bands) and `app/services/[slug]/page.tsx` (detail template: whenNeeded, whatYouGet, process, FAQs, related, CTA), including the "No full wraps" handling from content.
- **C — Locations:** `app/locations/page.tsx` (areas index) and `app/locations/[slug]/page.tsx` (town template) — shares the services template shape; reuse components via `components/`, owned by this agent only for location-specific parts.
- **D — About, Portfolio, legal:** `app/about/page.tsx`, `app/portfolio/page.tsx` (from `portfolio.json`; check how the prototype's `build_portfolio_page.py` lays it out), keep `privacy-policy` and `cookie-policy` from base-template, adjusted to the business name/contact (do not invent legal claims; keep generic base-template wording and flag it in the report).

Shared components (cards, FAQ list, ticket strip, CTA band) are created by whichever agent first needs them: to avoid same-file conflicts, **Agent B owns `components/shared/*`**; A, C and D import from it, and must wait for B's components only if they need a component B has not yet created (then build a local one and note the duplication for later).

```bash
# Verification gate — STOP if this fails
pnpm --filter $PKG run type-check
pnpm --filter $PKG run lint
pnpm --filter $PKG run test
pnpm --filter $PKG run validate:content
! grep -rIn "Illustrative mock-up\|Real project photos to come" sites/tgk --exclude-dir=node_modules --exclude-dir=.next | grep .
```

```bash
git add sites/tgk
git commit -m "feat(tgk): home, services, locations, about and portfolio pages

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 6: Contact form, SEO, analytics

**Goal:** A real contact form wired through the platform's handler, plus metadata, structured data, sitemap, robots (indexable), and consent-gated analytics.
**Model:** sonnet — standard wiring against existing factories and a known DCS pattern
**Execution:** delegate to 1 sonnet sub-agent
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** `sites/tgk/test/contact-email.test.ts`, modelled on `sites/dcs/test/contact-email-branding.test.ts`: stub only `https://api.resend.com/emails`, invoke the real `app/api/contact/route.ts`, assert the exact outbound JSON — snake_case `reply_to` (notification → enquirer, confirmation → `BUSINESS_EMAIL`), `to`/`from` from env, TGK colours in the HTML. **No real recorded Resend payload exists in this repo for this site: this assertion shape is derived from the DCS test and Resend's documented API, flagged as not recorded live.**
- **(b) Invariant on real data:** sitemap lists exactly 1 + (static pages) + 40 + 19 URLs and every one maps to a real route; JSON-LD for the LocalBusiness validates as JSON and contains the real phone/email/address/`sameAs` Instagram; no `noindex` in any metadata or header; `robots.txt` allows all and references the sitemap.
- **(c) Rollback:** `git revert <this phase's commit>` (code-only).
- **(d) Hard fail:** camelCase `replyTo` anywhere in the contact path; `TURNSTILE_SECRET_KEY` referenced without the widget rendered; `spamTagging` enabled; sitemap count mismatch; any `noindex` remaining.

Steps:

1. `app/api/contact/route.ts` via `createContactHandler` from `@platform/core-components` (subpath imports per the repo memory, not the barrel, if the site `lib/` shims need factories). Supply `themeColors` from the TGK tokens as literal hex (email clients cannot read CSS variables) — read the token values from `theme.config.ts`, do not retype them. **Do not** enable `spamTagging` (DCS-only, opt-in). Env: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `BUSINESS_EMAIL` (= office@thegraphickings.co.uk) — read names from base-template; add to `turbo.json` env.
2. Contact page form: port the prototype contact layout; fields per base-template's form; render the Turnstile widget **only** when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set (never set the secret without the widget); document that both are set together, in Production only, in the final report (setting them is a later live step).
3. Metadata: titles/descriptions from content frontmatter; Open Graph image (use a brand/hero image from R2 and confirm it is not blocked by CSP); canonical URLs on thegraphickings.co.uk.
4. JSON-LD: LocalBusiness (name, phone, email, address, hours, `sameAs` Instagram), Service + FAQ + Breadcrumb on service pages, emitted by page components from frontmatter (not MDX-embedded `<Schema>`; props there are stripped).
5. `app/sitemap.ts` and `app/robots.ts`; ensure the prototype's `noindex` is not carried over anywhere (metadata, headers in `next.config.ts`, `vercel.json`).
6. Analytics/consent: reuse the platform's GA4 + consent components gated on `NEXT_PUBLIC_GA_MEASUREMENT_ID`; no ID exists yet, so it must render nothing without it (state this in the report).

```bash
# Verification gate — STOP if this fails
pnpm --filter $PKG run type-check
pnpm --filter $PKG run lint
pnpm --filter $PKG run test
! grep -rIn "replyTo\|noindex" sites/tgk --include=*.ts --include=*.tsx --include=*.json --exclude-dir=node_modules --exclude-dir=.next | grep -v "test/" | grep .
```

```bash
git add sites/tgk turbo.json
git commit -m "feat(tgk): contact handler, SEO, structured data and consent-gated analytics

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Phase 7: Fidelity verification and final gates

**Goal:** Prove the site matches the prototype and the cardinal viewport rule, then run every correctness gate.
**Model:** sonnet — scripted Playwright measurements plus fixing what they find
**Execution:** delegate to 1 sonnet sub-agent for the harness and fixes; orchestrator runs the final gates itself
**Failure contract:**

- **Fail fast.** Any uncaught exception aborts the phase immediately — do not swallow it, retry blindly, or continue to the next step.
- **Show the evidence.** On failure, print the full traceback AND the offending record (the exact input/row/item being processed when it threw). No bare error messages.
- **No partial passes.** A phase that processed only some of its records has FAILED, not passed. Never report success on partial data — surface the shortfall.
- **Verdict line, always.** End the phase with exactly one line: `PASS — <n>/<total> records, 0 errors` or `FAIL — <n>/<total> records, <e> errors: <first offending record>`. The counts are mandatory, on both PASS and FAIL.

**Gate contract:** (all four required — see templates/gated-phase-brief-template.md)

- **(a) Golden-fixture test:** the harness compares the built site against the **real prototype pages** served locally (the golden reference): for every route, section heights, section order and headline text.
- **(b) Invariant on real data:** across **all 65 pages x 3 desktop viewports (1440x900, 1280x720, 1366x640)**, no `header`/`section`/`footer` taller than the viewport + 1px (the prototype's own measured rule; a documented exception: contact at 1366x640 was 546px, inside the visible area); at 390x844 no horizontal overflow (`scrollWidth <= 390`); every internal link returns 200 from `next start`; the hero `h1` computed `font-stretch`/`font-weight` equals the prototype's; compiled `.next/static/css/*.css` contains the expected `@media (min-width:…)` rules for each breakpoint used; zero console errors and zero CSP violations on home, one service, one location, contact (images must load from the R2 host).
- **(c) Rollback:** `git revert <this phase's commit>`; the harness is additive.
- **(d) Hard fail:** any section over viewport; any overflow; any 404 internal link; any CSP console error; pages measured != 65 x 3 (partial run = FAIL).

Steps:

1. Serve the prototype for reference: `cd $PROTO && python3 -m http.server 8801` (use 8801; if 8800 is occupied, do not kill it). Build the site (`pnpm --filter $PKG run build`) and run it with `next start` on another free port. **After starting, confirm the listening PID is the new process (`lsof -i :<port> -sTCP:LISTEN`) and the log shows no `EADDRINUSE`** — a stale server silently answers instead.
2. Write `sites/tgk/e2e/fidelity.spec.ts` (Playwright, chromium) implementing (b), plus a `scripts/fidelity-compare.ts` that outputs per-route differences versus the prototype (section count and headline text). Save screenshots of home, one service, one location and contact at 1440x900 for both prototype and site in the scratchpad (not committed) and **look at them** (Read the images) before reporting; describe any visible drift.
3. Fix whatever fails in `sites/tgk`. If a fix would change the prototype's design, STOP and report rather than improvising.
4. Safari and WebKit testing are out of scope by Ricky's decision. Playwright chromium is the automated browser. Not testable here (state explicitly in the report, do not claim verified): real mobile devices, keyboard walkthrough beyond the menu and selector. A real-Chrome pass (claude-in-chrome) on the built site is done by the interactive session after this run, not by this session.

```bash
# Verification gate — STOP if this fails (orchestrator runs this itself, in order)
pnpm --filter $PKG run type-check
pnpm --filter $PKG run build          # runs alone: writes .next/
pnpm --filter $PKG run lint           # lint and test may run together after build
pnpm --filter $PKG run test
pnpm --filter $PKG run validate:content
pnpm --filter $PKG run test:e2e:smoke
pnpm --filter $PKG exec playwright test e2e/fidelity.spec.ts --project=chromium
npx tsx tools/find-dead-code.ts --site sites/tgk   # report only; candidates, not findings — do not delete anything
```

```bash
git add sites/tgk
git commit -m "test(tgk): fidelity harness against prototype and final fixes

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Parallel execution groups

This section lists work units that can run concurrently. Each group lists items that MUST be launched in a single Task-tool message. Items across groups run sequentially in the order listed. Groups are named `G1`, `G2`, … for reference.

### Intra-phase groups

| Group | Phase   | Items                                                                                                              | File overlap                                              | Model  | Rationale                                                            |
| ----- | ------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ------ | -------------------------------------------------------------------- |
| G1    | Phase 3 | Read `$PROTO/content/STYLE.md`, `build_content.py`, one service file, one location file                            | none (reads only)                                         | n/a    | Independent reads — batch in one message                             |
| G2    | Phase 4 | Read `$PROTO/styles.css`, `inner.css`, `app.js`, `index.html`, `NOTES.md`                                          | none (reads only)                                         | n/a    | Independent reads — batch in one message                             |
| G3    | Phase 5 | Agent A (home), Agent B (services + `components/shared/*`), Agent C (locations), Agent D (about, portfolio, legal) | none — each owns disjoint paths; shared stylesheet frozen | sonnet | Independent page families on a finished shell; B owns the shared dir |
| G4    | Phase 7 | Run `type-check` then (after `build` completes alone) `lint` and `test`                                            | none (read-only checks)                                   | n/a    | Read-only gates may run together; `build` must run alone             |

Phases 1, 2, 3, 4, 6 and 7's implementation: **1 sub-agent, sequential** (Phase 4 is 1 opus sub-agent).

### Cross-phase groups (only if phases are truly independent)

| Group  | Phases | Items | Rationale |
| ------ | ------ | ----- | --------- |
| (none) |        |       |           |

### Sequential points — MUST NOT parallelise

| Item                                                                 | Reason                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Verification gates (type-check / build / lint / test) between phases | Each phase's output gates the next. Gates are the synchronisation barrier.      |
| `pnpm install` and lockfile changes (Phase 1)                        | Workspace-wide write; nothing else may run during it.                           |
| Git commits                                                          | One commit per phase, in order. Commits are never batched.                      |
| Any file edited by two or more items                                 | Same-file edits must always serialise (hence the frozen stylesheet in Phase 5). |
| `next build` (Phase 7)                                               | Writes `.next/`; races with anything reading or writing there.                  |

---

## Cost Estimate

| Phase                             | Model  | Est. input tokens | Est. output tokens | Est. cost  |
| --------------------------------- | ------ | ----------------- | ------------------ | ---------- |
| Phase 1: Scaffold                 | sonnet | ~60k              | ~8k                | ~$0.20     |
| Phase 2: Tokens and fonts         | sonnet | ~40k              | ~8k                | ~$0.16     |
| Phase 3: Content conversion       | sonnet | ~120k             | ~25k               | ~$0.50     |
| Phase 4: Design shell             | opus   | ~90k              | ~40k               | ~$1.20     |
| Phase 5: Pages (4 sub-agents)     | sonnet | ~300k             | ~80k               | ~$1.40     |
| Phase 6: Contact, SEO, analytics  | sonnet | ~80k              | ~20k               | ~$0.36     |
| Phase 7: Fidelity and final gates | sonnet | ~150k             | ~30k               | ~$0.60     |
| Orchestrator (coordination)       | sonnet | ~200k             | ~20k               | ~$0.60     |
| **Total**                         |        | **~1.04M**        | **~231k**          | **~$5.00** |

Estimation: rough, rounded up, using the template's method (~5 tokens per line). Treat as indicative (rates not re-verified; tool/agent loops usually cost more than file-size estimates).

---

## Out of scope for this session (done interactively afterwards, with dry-runs and Ricky's go-ahead)

Do NOT do any of these in the YOLO session:

1. Copy the images from the prototype R2 prefix (`prototypes/2026-11-08_tgk-prototype/…`) to a production prefix and repoint the site; the site reads the base URL from one place so this is a one-line change.
2. Verify `thegraphickings.co.uk` as a Resend sender domain; set `RESEND_*`, `BUSINESS_EMAIL`, Turnstile (site key + secret together, Production only) and GA env vars on Vercel.
3. Create the Vercel project `tgk` (CLI, not MCP), connect the repo, add the domain, change DNS.
4. Merge `feature/tgk-build` → `develop` → staging → PR to `main` (`/deploy.changes`), watch CI, confirm the production deploy is live and hit the URL.
5. Retire or noindex `graphic-kings-proto`; update memory and docs.

## Final Report

After all phases complete, output:

1. Phases completed — list each with commit SHA
2. Build status — confirm all gates pass (`type-check`, `build`, `lint`, `test`, `validate:content`, `test:e2e:smoke`, fidelity spec)
3. Any exceptions or intentional deviations from the plan (the removal of the mock-up tags is intentional; list anything else, including the font-loading choice and byte sizes)
4. Fidelity results: pages x viewports measured, any exception, the screenshots viewed and what drifted
5. Facts still unverified (real devices, live Resend payload shape, GA ID, legal-page wording) — stated plainly
6. Token usage and cost estimate:

   | Model     | Est. input tokens     | Est. output tokens | Est. cost |
   | --------- | --------------------- | ------------------ | --------- |
   | sonnet    | [total across phases] |                    | $X.XX     |
   | haiku     | [if used]             |                    | $X.XX     |
   | opus      | [if used]             |                    | $X.XX     |
   | **Total** |                       |                    | **$X.XX** |

   Compare to the Cost Estimate above. For exact figures: check console.anthropic.com.

## Update Session File

After completing all phases, append to `output/sessions/2026-12/2026-12-03_tgk-build/yolo-brief.md`:

```markdown
## Completed

**Date:** [today]
**Status:** All phases executed successfully

[1-paragraph summary: what was implemented, any surprises]

### Commits

[list each commit SHA and message]
```

Also update `session.md`'s status and tick off phases 1–7 (leave 8–9 open). Confirm this was done in the final report.

## Run Wrap-Up

After completing all phases and updating the session file, run:

/wrap-up-session

This writes a wrap-up summary to the session folder. **Do not skip it.**

## Rules

- STOP on any failed verification gate — do not continue to next phase
- **Honour every phase's `**Failure contract:**`.** Fail fast on any uncaught exception (never swallow, blind-retry, or press on), print the full traceback and the offending record, and never report a phase as passed on partial data. Each phase MUST end with its one-line PASS/FAIL verdict including counts (`PASS — <n>/<total> records, 0 errors` / `FAIL — <n>/<total> records, <e> errors: <first offending record>`). A FAIL verdict is a failed gate — STOP.
- **Honour every phase's `**Gate contract:**`.** A phase passes only when its golden-fixture test (a) is green against a real recorded shape, its real-data invariant (b) holds, and the type-check is clean — executed via the phase's verification-gate block, not just declared. A phase whose fixture/invariant did not actually run has NOT passed — STOP. Have the phase's rollback (c) to hand before you start it.
- Read every file before editing it
- **Never push.** Leave all changes on `feature/tgk-build`. Never commit to `develop`, `staging` or `main`. Never run any command that writes to Vercel, R2, DNS, Resend or GitHub.
- **Delegate every phase's implementation to sub-agents by default.** The orchestrator coordinates, gates, and commits — it does NOT write phase code inline. Only implement inline when the phase explicitly declared the inline exception (none do).
- **The `**Model:**` tier names the sub-agent's model, not the orchestrator's.**
- **Consult the `## Parallel execution groups` section before launching any work.** Every item in a group MUST be launched in a single Task-tool message. Items not in a group run sequentially, still as delegated sub-agents. Never parallelise across phase boundaries. If the groups table and the phase prose disagree, the groups table wins.
- Stage explicit paths only; never `git add -A`. The unrelated `docs-site/` and ka-exporters changes must remain uncommitted and untouched.
- Dry-run and report counts before any bulk or irreversible action (the content conversion script runs with `--dry-run` first and reports counts).
- Minimal changes only — implement what the plan says, nothing more. Surface "I also noticed X"; do not act on it.
- The Co-Authored-By line in commits reflects the **orchestrator** model (`Claude Sonnet 5.5`), not the sub-agent tier. If the running orchestrator differs, use the actual running model.
- Never set `TURNSTILE_SECRET_KEY` in any env file; never enable `spamTagging`.
- Never invent a fixture for an external system. Where no real recording exists (the Resend payload), say so in the report.

## Completed

**Date:** 2026-12-03
**Status:** All phases executed successfully

`sites/tgk` (package `tgk`) was scaffolded from base-template, themed with the prototype tokens, loaded with 40 services and 19 locations as validated MDX, and given the ported stylesheet, shell, all page types, contact handler, SEO, JSON-LD, sitemap/robots and a Playwright fidelity harness. Surprises: inner.css restyled the homepage (fixed by scoping inner rules off a `tgk-home` class); the Archivo latin subset lacked the arrow glyph (fixed with `adjustFontFallback: false`); base-template blog/projects/reviews routes were removed; the contact form dropped the prototype's photo upload (handler is JSON-only) and the message field is now required. Final gates: type-check, build, lint, test (259 passed, 2 skipped), validate:content (68/68), smoke e2e (7/7), fidelity spec (12/12; 65 pages x 3 viewports, 0 over-viewport, no mobile overflow, all internal links 200).

### Commits

- 6a878cbd docs(tgk): build session spec and YOLO brief
- 555a84eb feat(tgk): scaffold sites/tgk from base-template
- 7d9e8c3e feat(tgk): theme tokens and Archivo font loading
- 4cd65b9a feat(tgk): convert prototype content to validated MDX
- f2666fd3 feat(tgk): design shell, stylesheet port, header and footer
- 64a44c50 feat(tgk): home, services, locations, about and portfolio pages
- 2bb267e4 feat(tgk): contact handler, SEO, structured data and consent-gated analytics
- 8f88cdde test(tgk): fidelity harness against prototype and final fixes
