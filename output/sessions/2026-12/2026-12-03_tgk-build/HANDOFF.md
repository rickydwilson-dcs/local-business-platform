# TGK Google Analytics (GA4) — handoff

**Status:** ready-to-resume. GA4 is live on production and was checked in a browser. One manual step is open: replace the dummy `GA4_API_SECRET` in Vercel.
**Branch:** `develop`. No code change was made for this task, so there is nothing to commit, push or merge for it.
**Commits:** 0 for this task. (`git log @{u}..` shows one unpushed commit, `3b497b8a` ka-exporters docs. It is unrelated to this task.)
**Working tree:** clean when checked, 2026-12-24.

This file sits in the tgk-build folder because it is the tgk site's session folder. The task had no folder of its own, and `output/sessions/.current-session` points at an unrelated DCS session.

## What this is trying to resolve

The owner asked for Google Analytics on The Graphic Kings (`sites/tgk`, live at `www.thegraphickings.co.uk`). They asked for the feature switches and the tracking ID to be set in Vercel. They first supplied `GTM-PCXKMRLJ`, a Google Tag Manager container ID. The platform has no GTM support: `Analytics.tsx` only does GA4 via `gtag.js`, with a `G-` measurement ID. I asked, and the owner then supplied the GA4 ID `G-3WYHLV6JKL`. GTM was not added.

## Actions taken

No git commits. All changes were in the Vercel project `tgk` (project id `prj_DPdhiIIbekTHm9aU9cgVbSvVzFwG`, team `team_wr412hUEEmAULurOOD1ZPXfm`), set with the `vercel` CLI, **Production environment only**:

- `NEXT_PUBLIC_FEATURE_CONSENT_BANNER=true`, `FEATURE_CONSENT_BANNER=true`
- `NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED=true`, `FEATURE_ANALYTICS_ENABLED=true`
- `NEXT_PUBLIC_FEATURE_GA4_ENABLED=true`, `FEATURE_GA4_ENABLED=true`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-3WYHLV6JKL`
- `GA4_API_SECRET=unused-server-tracking-off` (sensitive, a **dummy**; see "What was NOT done")

Then I ran `vercel redeploy` on the last good production deployment (`tgk-fm7gg8h59`), which produced `tgk-69v9fknim`, aliased to `tgk-sable.vercel.app` and Ready.

## Current state — verified 2026-12-24

- **Verified.** `vercel env ls production` lists all 8 vars above (checked again just before writing this).
- **Verified.** Newest production deployments are `tgk-66qsfovgm` and `tgk-69v9fknim`, both Ready, both about 2h old. I created only `tgk-69v9fknim`. I did not investigate where `tgk-66qsfovgm` came from.
- **Verified.** The live HTML at `https://www.thegraphickings.co.uk/` contains `G-3WYHLV6JKL`.
- **Verified in Chrome.** The consent banner appears. After I clicked Accept All, `typeof window.gtag === "function"`, `dataLayer` held 6 entries, `gtag/js` was loaded, and a request went to `region1.google-analytics.com/g/collect`. That click logged one test visit in the GA4 property.
- **Not set, on purpose.** `FEATURE_SERVER_TRACKING` is unset (off). `FACEBOOK_PIXEL` and `GOOGLE_ADS` are unset (off, both halves matching).
- The CSP in `sites/tgk/next.config.ts` already allowed `*.googletagmanager.com` and `*.google-analytics.com`, so no CSP change was needed.

## What was NOT done

- **The real `GA4_API_SECRET` is not set.** The value in Vercel is a dummy. The build check `validateAnalyticsEnv()` (`packages/core-components/src/lib/analytics/validate-env.ts`) throws in production if `FEATURE_GA4_ENABLED=true` and the secret is missing or starts with `PLACEHOLDER_`. That is why a dummy was used. The owner said they have the real secret and will overwrite it in Vercel. When last checked it still read "2h ago", so that has not happened yet. It is a per-data-stream Measurement Protocol secret, so do **not** copy one from another site. It is only read when server-side tracking is on (`FEATURE_SERVER_TRACKING=true`), which it is not.
- **No redeploy after the secret is replaced.** Env changes only apply to new deployments, and nothing needs the secret today.
- **No GTM support.** `GTM-PCXKMRLJ` is not used anywhere.
- **No Preview or Development env vars.** Analytics is off on previews, deliberately, so preview traffic stays out of the GA data.
- **No CSP-violation listener run and no repeated runs.** `docs/standards/analytics.md` ("Adding a tracking tag") and the memory note on tag initialisation call for this on a new tag. GA4 is an existing tag and the CSP already covered it, so I did only one browser check. Google's diagnostic pings fire intermittently, so a stricter check would repeat it.
- **No GA4 Realtime check.** I confirmed the hit left the browser. I did not look at the GA4 Realtime report.
- **Not checked:** Safari and real-device behaviour, and the Search Console `www` property (still not added).
- **The privacy and cookie policy text is still generic template wording** (`sites/tgk/CLAUDE.md`, "Known gaps"). It has not been reviewed for a site that now sets analytics cookies.

## Live-data changes already applied

- Production env vars on Vercel project `tgk`, listed above. All were created with `--force` (overwrite). None existed before, so nothing was overwritten.
- Redeploy `tgk-69v9fknim`, aliased to `tgk-sable.vercel.app`.
- Rollback: `cd sites/tgk && vercel env rm <NAME> production -y` for each var, then redeploy. Do **not** remove only some of the flags: the server and public halves must match or the build fails.

## Traps

- **The flags come in server and `NEXT_PUBLIC_` pairs that must match.** The one exception is the consent banner. If you change one, change both, or `validateAnalyticsEnv()` fails the production build.
- **`NEXT_PUBLIC_*` values are inlined at build.** Changing them needs a redeploy.
- **`vercel env ls` shows `NEXT_PUBLIC_*` values as encrypted blobs.** The server flags show as "Hidden/Secret" because Production vars were stored as sensitive. Check the live HTML instead of the listing.
- **`javascript_tool` in Chrome refuses calls that read `document.cookie`.** Check `typeof window.gtag` and `performance.getEntriesByType('resource')` instead.
- **The GTM ID in the original request is not a GA4 ID.** Putting `GTM-...` in `NEXT_PUBLIC_GA_MEASUREMENT_ID` would be wrong.

## Next step

After the owner has replaced the secret in Vercel, check it landed and the build still passes:

```bash
cd /Users/rickywilson/Sites/local-business-platform/sites/tgk
vercel env ls production | grep GA4_API_SECRET        # age should now read minutes, not hours
# a redeploy is optional (nothing reads the secret yet); to apply it anyway:
vercel redeploy "$(vercel ls tgk --environment production | awk '/Ready/ {print $3; exit}')"
curl -s https://www.thegraphickings.co.uk/ | grep -o "G-3WYHLV6JKL" | head -1
```

## Open questions

- Does the owner want Tag Manager (`GTM-PCXKMRLJ`) as well? That would be a shared-code change in `packages/core-components` (new flag, consent gating, CSP, tests, docs, e2e entry) and would go through develop → staging → PR into `main`.
- Does the owner want server-side tracking (`FEATURE_SERVER_TRACKING=true`) later? That is when the real secret starts to matter.
- When will the privacy and cookie policy wording be reviewed?
