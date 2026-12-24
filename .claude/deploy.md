# Deploy config

```yaml
base-branch: develop
promotion: staircase
promotion-target: main
direct-push: [staging]
gates:
  - pnpm type-check
  - pnpm lint
  - agent:cs-vercel-config-auditor
  - pnpm build
  - pnpm test
docs: update.docs
```

## Gates

Run type-check, lint and the Vercel config audit in parallel, then build, then test: build
and test write to `.next/`, `dist/` and test output, so they race if run together.

The audit is a full, read-only pass over rules VCA-001 to VCA-009. It writes to
`output/sessions/YYYY-MM/YYYY-MM-DD_deploy/findings-vercel-config.md`. Any Critical or High
finding blocks the deploy.

The pre-push hook also runs `type-check` and `lint`, and re-verifies staging E2E before a push
to `main`.

## Promotion — staircase with a PR-gated final rung

develop → staging → main, but the two rungs behave differently:

- **develop → staging**: plain `git push origin staging` after a local
  `git merge develop`. Gate on develop's CI (`gh run watch`) before merging up.
- **staging → main**: `main` is a GitHub-protected branch. A direct push is
  rejected with `GH006: Protected branch update failed` — pushing requires a
  PR, and GitHub also runs a required status check ("Verify promoted commit
  passed staging E2E") that the local pre-push hook pre-verifies for you.
  Do **not** attempt `git push origin main` after merging staging into a local
  main. Instead:

  ```bash
  gh pr create --base main --head staging --fill
  ```

  Report the PR URL and stop — do not merge it. A human (or the required
  check) owns the merge into `main`.

Gate on staging's E2E CI (`gh run watch`) before opening the PR into `main`.
