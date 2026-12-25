# Vercel Config Audit Findings

**Reviewer:** cs-vercel-config-auditor
**Scope:** full
**Date:** 2026-12-25
**Rules run:** VCA-001, VCA-002, VCA-003, VCA-004, VCA-005, VCA-006, VCA-007, VCA-008, VCA-009
**Rules skipped:** none

## Summary

No Critical or High findings. Three Low warnings. VCA-003 as written conflicts with the repo's CLAUDE.md and docs/standards/deployment.md, which require the `turbo-ignore` `ignoreCommand`; the 11 site `vercel.json` files that carry it are not counted as violations (see VCA-META-001).

## Findings

### [LOW] VCA-META-001: Rule drift between agent and CLAUDE.md (VCA-003)

- **File:** `CLAUDE.md` (Vercel Monorepo Configuration); `docs/standards/deployment.md` (lines 241, 249, 307)
- **Rule:** VCA-003 — no `turbo-ignore` / `ignoreCommand`
- **Violation:** Both documents say every site `vercel.json` MUST set `ignoreCommand` with `turbo-ignore`, and record that removing it made every project rebuild on every push. All 11 site `vercel.json` files comply with the documents and so contradict VCA-003 as written. Applied literally, VCA-003 would give 11 High findings.
- **Impact:** None for this deploy. Following VCA-003's remediation would reintroduce the rebuild-everything fault.
- **Fix:** A human updates VCA-003 in the agent definition (mark it superseded). Do not change the `vercel.json` files.
- **Effort:** trivial

### [LOW] VCA-004: `PLUGINS_MANIFEST_URL` read at build time, not in turbo.json

- **File:** `sites/dcs/lib/plugins.ts` (line 20); `turbo.json` (`tasks.build.env`)
- **Rule:** VCA-004 — build-affecting env vars must be declared
- **Violation:** Read by `generateStaticParams`, the plugins sitemap and Server Components, and not declared.
- **Impact:** Latent only. It is an optional override with a hardcoded default, and it is not among the variable names on the `dcs` Vercel project (checked with `vercel api`, names only). If someone sets it, the build may not receive it or may reuse a stale cache. Downgraded from High for that reason.
- **Fix:** Add `PLUGINS_MANIFEST_URL` to `turbo.json` `tasks.build.env`.
- **Effort:** trivial

### [LOW] VCA-007: Wildcard image host `**.r2.dev`

- **File:** `sites/{base-template,colossus-scaffolding,dch-automotive,dcs,delta-t-racing-cc,dj-fox-electrical,dpm-autobody,mad-graphics,npracing-v1,npracing-v3}/next.config.ts` (line 58; line 54 in dj-fox-electrical)
- **Rule:** VCA-007 — remote image patterns must be explicit
- **Violation:** `hostname: '**.r2.dev'` allows any public R2 bucket, not only this platform's. `sites/tgk` already pins its own bucket host.
- **Impact:** No build failure. Third-party images could be passed through the site's image optimiser.
- **Fix:** Replace with the specific bucket hostname, as in `sites/tgk/next.config.ts`.
- **Effort:** small

## Statistics

- Critical (blocks deploy): 0
- High (deploy likely fails): 0
- Medium (cache/perf/correctness): 0
- Low / warning: 3
- Total: 3

## Out-of-scope observations

Not covered by current rule set — for human review.

- VCA-008 only names `middleware.*`. No such files exist; the repo uses Next 16 `proxy.ts`, which the rule does not cover.
- VCA-002 passes under its documented-exception clause: `--webpack` is pinned on Next 16.1.5, and `docs/standards/deployment.md` (line 280) records the Turbopack PostCSS failure.
