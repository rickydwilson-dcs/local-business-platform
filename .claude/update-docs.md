# Documentation checks (local-business-platform)

Read by the global `/update.docs` skill. These are the project's own checks, on top of the
skill's general ones.

## Architecture docs match the code

| Doc                                              | Verify against                                                                               |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `docs/architecture/how-dynamic-routing-works.md` | The real `[slug]/page.tsx` files; look in `sites/base-template/app/` for undocumented routes |
| `docs/architecture/how-theme-system-works.md`    | `packages/theme-system/src/`: new tokens, changed defaults, plugin behaviour                 |
| `docs/architecture/how-build-pipeline-works.md`  | `turbo.json`: build order, new packages, changed scripts                                     |
| `docs/architecture/how-site-creation-works.md`   | `tools/create-site-from-project.ts`: new or changed steps                                    |
| `docs/architecture/architecture.md`              | The structure tree against `sites/` and `packages/`                                          |

## CLAUDE.md

- "How This Platform Works" describes the current architecture.
- The essential commands still work, and every linked doc exists.

## Package docs match exports

- `packages/core-components/CLAUDE.md`: component list against `src/index.ts`.
- `packages/intake-system/README.md`: API description against the actual exports.

## Links

Every markdown link in `CLAUDE.md`, `README.md` and `docs/architecture/architecture.md` points
to a real file.

## Rules

- Explain how and why, not just what.
- Never add hardcoded counts or version numbers. They go stale at once.
- Fix docs in the same commit as the code change that made them wrong.
