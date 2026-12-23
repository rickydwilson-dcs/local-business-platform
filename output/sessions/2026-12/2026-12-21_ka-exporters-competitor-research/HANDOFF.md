# KA Exporters: post-meeting research, sitemap and client docs: handoff

**Status:** in-progress. Research, recommendation and both client docs are done and the client docs are live. Committed locally on `develop` (378c1810), not pushed. No site build has started. We are waiting on the client's Part 1 answers.
**Branch:** `develop`. Commit `378c1810` holds this work; it is local only, not pushed, not merged to staging or main.
**Commits:** 1 (`378c1810`, 2026-12-23). The skill edits in `~/Sites/claude-skills` are still uncommitted.
**Working tree:** dirty. These files will not survive a fresh clone (verified with `git status --porcelain` on 2026-12-23):

- `docs-site/ka-exporters/cd5e8222/index.html` and `docs-site/ka-exporters/aca1b6bf/index.html` (modified; these are what is deployed)
- in `output/sessions/2026-11/2026-11-22_ka-exporters-prototype/client-docs/`: `build-questions.py`, `client-note.md`, `client-note.html`, `questions.html`, `questions.template.html`, `render-note.sh` (modified) and `new-groups.js` (untracked)
- this whole folder (untracked)

Skill files also changed, in a different repo (`~/Sites/claude-skills`, branch `develop`, uncommitted): `skills/marketing-team/client-document/{references/section-spine.md,assets/client-rationale-template.md,assets/document-template.html}`. The humanizer edit (`~/.claude/skills/humanizer/SKILL.md`, §28) is in a folder that is not a git repo.

## What this is trying to resolve

KA Exporters (K.A. Exporters Ltd, antiques and fine-art packing and export, UK and Europe van runs, warehouse storage, clearances) is moving off WordPress to the Local Business Platform. The prototype is at `ka-exporters-proto.vercel.app` (session folder `output/sessions/2026-11/2026-11-22_ka-exporters-prototype/`). After the client meeting Ricky wanted competitor research and a proposal for sitemap, positioning and content.

Decisions from Ricky that constrain everything:

- Storage is the growth line: internal, secure, containers and fixed spaces, **no self-access, never describe it as self-storage**.
- No household removals; clearance, and shipping things out of houses, are fine.
- Top-level antique furniture page (past lots first, running gallery later).
- Use-case examples per service may be illustrative, not real jobs. Ask the client for ideas first, then draft with them for approval.
- "Where the vans are this week" stays on the homepage and also sits under UK and Europe.
- Vans board = a phone-friendly admin screen, with an optional Google Maps share link per run (attached, not parsed). Instagram is not a data source (decided 2026-12-23 after seeing a real post: a map screenshot with unnamed lettered stops).
- A price ready reckoner, built from the client's own quoting rules (below).
- The meeting's information outweighs the earlier Instagram trawl, and the client liked the design and direction.
- Research brief only: no invented case studies, no publish-ready claims, keep observations, inferences and recommendations separate.

## Actions taken

No commits. In order:

1. Researched Abels, Witham Brothers, Cadogan Tate, Fox, Chudleys (chudleyinternational.com, confirmed), Hedleys Humpers, Robinsons Relocation, plus search language and furniture sales. Findings in `raw/` and `research-synthesis.md`.
2. Wrote `recommendation.md`: positioning, 23-row page table (about 26 pages with sub-pages and policy pages), navigation and page hierarchy, furniture sales, use cases, build order, risks, and section 10 (dynamic features: vans board and price guide).
3. Wrote `storage-page-draft.md` (only "internal, secure, no self-access, containers and fixed spaces" are client facts; the rest is `[CONFIRM]`) and `client-questions.md` (internal draft).
4. Rebuilt both client docs, then edited them several times (below). Deployed on 2026-12-23.
5. Edited the `client-document` skill template and the humanizer skill (see Traps).

Client docs (source in `.../2026-11-22_ka-exporters-prototype/client-docs/`):

- **Note** `cd5e8222`: `client-note.md` -> `./render-note.sh` -> `client-note.html` -> copied to `docs-site/ka-exporters/cd5e8222/index.html`. Opens by thanking them for the meeting, says the design and direction stay, and that the meeting counts for more than Instagram. Section 2 covers the research. Section 4 has the page list and a client-safe page-hierarchy diagram. Section 8 covers the vans screen and map link. Section 9 has the quote-rules table. Section 10 is "About the prototype you saw" (renamed from "One thing to say out loud first"). Section 11 asks for Part 1 now.
- **Questions** `aca1b6bf`: `new-groups.js` is the source of the question list, spliced into `build-questions.py`, which writes `questions.template.html`; `__REPLY_TO__` is replaced by `mail@digitalconsultingservices.co.uk` to make `questions.html`, copied to `docs-site/ka-exporters/aca1b6bf/index.html`. 75 questions (19 check, 56 ask), split into Part 1 (25, before we build) and Part 2 (50, later with draft pages). localStorage key is `kae-questions-v3`.

## Current state: verified 2026-12-23

- **Deployed:** `vercel deploy --prod --yes` from `docs-site/` ran and produced `dcs-docs-8sjj0981o-ricky-wilsons-projects.vercel.app`. A `curl` of both live URLs returned HTTP 200 with the new text (note: "About the prototype you saw", "counts for more than", "NOT IN THE MENU"; questions: "Part 1: please", "Adding a map link", `kae-questions-v3`). I did not view either live page in a browser; I only grepped the served HTML.
- **Question counts** came from the built file: 19 check, 56 ask, 25 in Part 1.
- The questions page script passes `node --check`.
- **The client's quoting rules** (from Ricky's pasted email, 2026-12-23), all stated as approximate:
  - first item about £80 to £100
  - further items about £10 to £20 by size
  - London central or congestion area £100 per job
  - wardrobe or large table £200 (two-man lift)
    They are in the note's table and in the questions as four checks plus five opens.
- **Pricing assessment given to Ricky (estimates, not measured):**
  - Vans board is about 3 to 6 hours, reusing the mollyxpaolo pattern (HMAC-cookie gate, one JSON object in an R2 bucket with ETag writes). No new paid service. It needs a new R2 bucket and token plus about six env vars. R2 cost not verified.
  - The reckoner is a pure function, about 1 to 2 hours, and its rules can sit in MDX frontmatter. It needs no admin screen.
  - Pricing page tiers (fetched earlier): Professional up to 20 pages £1,495, Growth up to 100 pages £2,995. The build is about 26 pages. Ricky plans about £1,000 (£500 existing-customer discount). That is Ricky's decision, and no price appears in any client doc.
- Unverified: the client contact is named "Charlotte" in the note's `prepared_for` line, carried over from November. Fox is assumed to be fox-moving.com and Hedley's hedleysgroup.com (not confirmed by the client). Google Maps share-link domains (believed `maps.app.goo.gl` and `google.com/maps`).

## What was NOT done

- **Pushed or promoted: no.** The commit is local on `develop`. Nothing has gone to origin, staging or main. This file's own post-commit edit is uncommitted.
- **No site code exists.** No `sites/ka-exporters` build, no admin screen, no reckoner, no MDX content. The prototype is still the November one; the Vercel project is `ka-exporters-proto`.
- **The client has not answered anything.** Her saved answers, if any, were under old keys (`v1`, `v2`) and will not appear on the new page.
- **Client facts are unconfirmed.** Storage sizes, security and insurance, house-move handling, the 2022 leaflet claims, the £200 and London rule details, size bands, distance, whether prices cover only UK van runs.
- `recommendation.md` §10.2 (price guide) predates the quote rules: it still says "keep rules in config or on the same admin screen" and "codify their method first". It was not updated.
- `client-questions.md` (the internal draft) is out of date relative to the questions page.
- `docs-site/README.md` title row for the KA note was not updated.
- No Monday-reminder mechanism was investigated (Vercel cron not checked).
- The "Where info@kaexporters.co.uk should deliver" and legal pages (privacy, cookie, terms) are open. Terms need legal review.
- No `session-wrap-up.md` yet, and `output/sessions/.current-session` points at an unrelated September session (so `/handoff` without arguments would target the wrong folder).

## Live-data changes already applied

Only the docs deployment: `docs-site` production deploy to Vercel project `dcs-docs` on 2026-12-23, replacing the old content at `https://docs.digitalconsultingservices.co.uk/ka-exporters/cd5e8222/` and `/aca1b6bf/`. Rollback: `vercel rollback <previous deployment url>` from `docs-site/` (list with `vercel ls dcs-docs`); the previous deployment is the one listed after `8sjj0981o`. No other system was written to.

## Traps

- **Heading dependency.** `render-note.sh` locates the disclosure panel by the exact heading text "About the prototype you saw". Rename the heading and the script's assertion fails, or the panel is lost.
- **Never run `sed -i` without `''` on macOS.** A `sed -i "..."` failed earlier and the pipeline silently copied the old `questions.html` into `docs-site`. Regenerate with Python, then grep the deployed copy for a new string before trusting it.
- **`questions.template.html` still holds `__REPLY_TO__`.** Always produce `questions.html` from it by replacing the placeholder with `mail@digitalconsultingservices.co.uk`, and check the count of `__REPLY_TO__` is 0.
- **Changing the `KEY` constant** (`kae-questions-v3`) discards any answers already saved in the client's browser. Don't bump it again unless the question order changes.
- **The question list is defined in `new-groups.js` but the build uses a copy spliced into `build-questions.py`** (as `G0`, with the Part 1 split in `R1`). Editing only `new-groups.js` changes nothing until it is spliced in again. Part 1 membership is the `R1` set of question titles; a title change silently drops a question into Part 2.
- **Skill templates changed in another repo.** The `client-document` skill's section 6 heading is now "What is placeholder or invented" (was "One thing to say out loud first"). Older documents built from the old template still use the old heading in their own render scripts. The humanizer's §28 now lists announcement phrases. Neither skill change is committed.
- **Competitor findings came from agent summaries via WebFetch.** Word counts are approximate and quotes need rechecking at source before any is used publicly. Research on Chudleys International was never re-run (that agent was stopped).
- **The repo's CLAUDE.md MDX-only rule.** The vans board and reckoner are deliberate exceptions to be agreed before build. Any new site's vercel.json needs the `ignoreCommand`, and the Vercel project must be named `ka-exporters` only for production (prototype is `-proto`).

## Next step

1. Wait for the client's Part 1 answers (arrive as emailed or copied text to `mail@digitalconsultingservices.co.uk`).
2. Meanwhile, if Ricky wants the work saved, on `develop`:
   `git add output/sessions/2026-12/2026-12-21_ka-exporters-competitor-research output/sessions/2026-11/2026-11-22_ka-exporters-prototype/client-docs docs-site/ka-exporters && git commit` (commit only; do not push or deploy without being asked). Commit the skill edits separately in `~/Sites/claude-skills`.
3. When answers arrive: update `recommendation.md` (§2 page set, §8 decisions, §10.2 with the confirmed quote rules), then draft the Part 2 content and send the draft pages for fact-checking.
4. Build only after Part 1 is back: create `sites/ka-exporters` from `sites/base-template` on a feature branch off `develop`; read `docs/guides/adding-new-site.md` first. For the vans admin screen, read `sites/mollyxpaolo/{lib/token.ts,lib/access.ts,lib/curation.ts,app/api/admin/curation/route.ts}` as the pattern, and consider extracting the gate and store to a `core-components` factory.

## Open questions

For Ricky:

- Is "Charlotte" the right person for the `prepared_for` line?
- Final price: about £1,000 holds only if the launch is held to about 20 content pages (Professional tier); the proposal is about 26. Which pages to defer if so? (My suggestion: "Storage for antiques and fine art" and "Storage with shipping, clearances and estates".)
- Should the reckoner's prices live in MDX frontmatter (no admin screen) or on the admin screen?
- Does the note need a date promise for Part 2?
- Commit this work, and on which branch name?
- Should the `.current-session` pointer be updated to this folder?
