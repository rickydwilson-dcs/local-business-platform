# Review agents (local-business-platform)

Repo override for the shared `/review.code` command. Rows merge over the built-in registry
(same key replaces the built-in, new key is added). Read by `/review.code` and `/fix.findings`.

`/fix.findings` also reads the prose below as rules for every fixer. The root `pnpm` scripts
(type-check, lint, build, test) are detected automatically, so only the extra steps are listed.

**Fixer rules:**

- When a finding says to copy from `colossus-scaffolding` (the reference site), read the source
  file in `sites/colossus-scaffolding/` first and confirm it exists and matches what the finding
  describes before copying.
- Files where Next.js requires a default export are exempt from the named-exports rule (see
  root `CLAUDE.md`); don't convert them.

**Final verification:**

1. `npm run --prefix sites/<site> test:e2e:smoke`, once for each site under `sites/` touched by
   the fix session. Run it from the repo root; do not `cd` into the site.

| key    | trigger                                                                                                       | agent                      | id-prefix | findings-file             | readonly | notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------- | -------------------------- | --------- | ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| vercel | `vercel.json`, `next.config.*`, `turbo.json`, `tailwind.config.*`, `middleware.[tj]s`, `sites/*/package.json` | cs-vercel-config-auditor   | VCA       | findings-vercel-config.md | yes      | Also treat `sites/*/package.json` as a sensitive file (the built-in trigger omits it).                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| theme  | `packages/themes/**`, `packages/theme-system/**`                                                              | cs-theme-package-validator | TPV       | findings-theme-package.md | yes      | Before checking, read `packages/theme-system/src/types.ts` for the live `THEME_NAMES` and variant unions; do not rely on values in rule examples. Scope to the theme directories touched, or all themes for a full audit. Fix guidance for `/fix.findings`: structural findings (TPV-001 to 005, 015) are trivial direct edits; token findings (TPV-006 to 011) need the theme config schema, so use a general-purpose executor; hardcoding findings (TPV-012 to 014) become a planned large fix when more than 3 files are affected. |
