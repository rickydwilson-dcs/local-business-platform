# KA Exporters — prototype session

**Status:** Started 2026-11-22 (discovery)
**Goal:** Redesign and expand the KA Exporters site as an HTML prototype (content, design directions, Higgsfield imagery where needed). React build in `sites/ka-exporters` only after a direction is approved.

## Decisions

- **Prototype Vercel project:** `ka-exporters-proto` (`-proto` suffix mandatory, see root CLAUDE.md).
- **Prototype lives here** as plain HTML; no `sites/` folder until approved.
- Assets go to R2, not git (see docs/guides/prototype-hosting.md).

## Sources reviewed

- Live site https://www.kaexporters.co.uk/ (WordPress, SiteGround; one page, no internal nav; footer credit is DCS).
- Instagram @kaexporters: 192 posts, 987 followers, bio "Fine Art Packers & Shippers - Worldwide". Highlights: "About us", "New Arrivals". Not yet reviewed: post captions, leaflets, New Arrivals highlight.

## Facts gathered (existing site + Instagram "About us" highlight)

- K.A. Exporters Ltd, established 2006. Founders spent 30+ years in the antiques trade, buying and selling antiques internationally.
- Has shipped to Japan, Korea, America, Australia, India (site omits Australia; Instagram includes it).
- Courier service for fine art, jewellery and paintings to UK, Europe and overseas.
- Specialist services for auction houses and their clients.
- UK: antique fair collection/delivery, household removals and storage, single item or full load, house clearances, eBay collection/delivery, UK delivery from £70.
- Worldwide: packing and shipping, full UK and European delivery, 20ft–40ft container packing.
- Phones on site: 07738 726774, 07561 711366. Email: not published (site mailto is a placeholder).
- Imagery on Instagram: depot exterior with branded vans, crated furniture, loaded trucks, shipping container loading, carved antique furniture. Logo: Union Jack crown with "K.A. EXPORTERS / Fine Art Packers & Shippers", navy and red.

## Confirmed by Ricky (2026-11-22)

- **Email:** info@kaexporters.co.uk. The client's mail lives on a different domain, so this is a redirect/forward to set up at launch (not yet done).
- **Address:** use Unit 1, Lapwing Business Park, Wartling Road, Pevensey, East Sussex, BN24 5BW. The client may hold both Unit 1 and Unit 3; Ricky said go with Unit 1.
- **Logo:** `~/Downloads/KAE-Logo.ai` is a 1-page PDF with vector paths. Converted to `logo/kae-logo.svg` and `.png` here (wordmark + Union Jack crown, no strapline). Sampled fills: red `#E30613`, navy `#2D3077`, near-black `#1D1D1B`, white. Binaries and SVG are gitignored here; the tracked copy goes in `sites/ka-exporters/public/` at build.

## Still unresolved

- Countries list differs between site and Instagram (Australia): use the Instagram list (it's the newer wording) unless the client says otherwise.

## Open items

1. Leaflets: found one, post DFFPXd9IVBH (29 Oct 2026, "Bought it at auction, Facebook or eBay? We can collect it for you!"). Instagram labels it "AI content": its photos (gavel, antiques room) are AI-generated, so use its copy and structure, never its imagery as real photography. More leaflets to find.
2. Real prices beyond "from £70"; service areas; insurance/accreditations (do not invent).
3. Visual references the client likes or dislikes.

## Leaflet 1 content (auction / Facebook / eBay collections)

Headline: "Bought it at auction, Facebook or eBay? We can collect it for you!" Pitch: purchased furniture, antiques, artwork from an auction house, Facebook Marketplace or eBay; KA Exporters takes the hassle out of collection. Six points: auction house collections; furniture, antiques and artwork; Facebook Marketplace collections; reliable collection and delivery service; eBay item collections; careful handling. Single item or multiple lots. Strapline: "KA Exporters – making collections and deliveries easy!" Leaflet shows phone 07738 726774 (only one of the two site numbers).

## 2022 original content pack (reviewed 2026-11-22)

Location: `~/Library/CloudStorage/GoogleDrive-rickydwilson@gmail.com/My Drive/Websites/KAExporters/wetransfer_ka_2022-10-26_1025` (182 files, 15MB). Not copied into the repo.

- `KA Exporters-A4-rollfold.pdf` (the leaflet): tri-fold, 2 pages. Copy: est. 2006; 30+ years in antiques trade; "We've shipped everything from precious paintings to fine jewellery and we've never failed to deliver" (the live site dropped "never failed to deliver", a claim the client should re-confirm before we reuse it). Services page matches the live site. Names two auction platforms as partner logos: **the saleroom** and **easyliveAuction**. Rollfold still says Unit 3 and lists both phones, email info@kaexporters.co.uk, a map of the unit.
- `buying cards/` (78) and `untitled folder/` (76): near-duplicates, about 76 photos of antique furniture, clocks and chairs, mostly in the depot. Appear to be stock the firm handled. Usable only after the client confirms they own them.
- `front cover/`, `pages 2-3/`, `page 3/`: leaflet photography, including real packing (fragile-taped boxes, wooden crates, container load).
- **Not safe to reuse:** images that are screenshots of a "auction hammer" web search, a 1stdibs.com page screenshot, a stock aerial of a container ship, a dealer-style clock cutout. Third-party images; exclude from the prototype.
- `KAE-Logo.ai`: same as the Downloads copy.

## Content feasibility (what we can write vs what we cannot)

Client is unlikely to supply rich copy in their own words. Plan for thin source material that they can verify, not author.

**Can write with confidence (derived from facts we hold, client only verifies):** home; about (2006, 30+ years antiques, auction-house background, destinations); service pages for the eight listed services (antique fair collection, household removals and storage, house clearances, eBay/Facebook/auction collections, single item or full load courier, UK delivery from £70, worldwide packing and shipping, container packing); contact; a generic "how it works" process; destination overview (Japan, Korea, America, Australia, India, Europe).

**Can write only as general knowledge, flagged for client check:** what fine-art packing involves (crates, wrapping, fragile labelling, insurance), what container packing involves (20ft/40ft), auction-house collection process, packing-and-shipping FAQs. This is plausible, but process specifics (materials, insurance cover, customs paperwork, lead times, collection radius) must come from them. Treat as draft, not fact.

**Cannot responsibly write:** prices beyond "from £70", insurance or accreditation claims, named customers or testimonials, case studies, service-area list, response times, any claim of "never failed to deliver". Leave as visible placeholders in the prototype (clearly marked) rather than invent.

**Realistic page count from this material:** about 8 to 10 pages (home, about, 5 to 6 services, contact). Beyond that the content gets padded: do not build 40-page programmatic location pages for this client.

**Cheapest way to get verifiable content from them:** a short questionnaire (10 to 12 questions) plus a phone call we record and write up; Instagram captions (192 posts) as a second source of real jobs and phrasing; a "recent jobs" feed built from their real photos once they confirm ownership.

## Progress 2026-11-22: instagram mining and first prototypes

- `instagram-findings.md`: all 192 captions mined. Business is UK-wide antique and auction transport first; containers, crating, storage, clearances are supporting. Route-announcement posts exist (about 48 of 192 by keyword).
- Decision: runs/"where our vans are" is fed by the official Instagram API (Instagram Login) via a daily cron at build time, shown as the client's own posts, hidden when stale. No weekly manual publishing by Ricky. Not built, prototype uses sample data. Needs checking: account type, scopes, app review. Never scrape Instagram in production.
- Three homepage directions in `prototype/`: `a-dispatch`, `b-saleroom`, `c-crate` (plus `prototype/index.html`). All self-contained HTML, brand navy `#2D3077` and red `#E30613`, viewport-fit verified at 680px-tall window (every section height = viewport), no sideways overflow.
- Assets: 19 client photos (2022 pack: container, boxes, crates, chairs, vase, 12 furniture) plus the van cropped from the rollfold PDF, in `prototype/assets/img/` (resized, gitignored, not yet on R2). Excluded: web-sourced screenshots and stock. Instagram image URLs could not be extracted (signed URLs are blocked), so Instagram originals must come from the client.
- Placeholders flagged in-page (yellow): experience wording, storage terms, service pages not built.
- Not done: no inner pages, no R2 upload, no Vercel publish (`ka-exporters-proto`), no Higgsfield imagery (real photos were enough for the homepage), questionnaire not yet written.

## Progress 2026-11-22 (round 2): feedback and imagery

- **Ricky's feedback on round 1:** no beige anywhere; palette is blues, white and red only; B and C layouts "very dull"; must read as a more sizeable operation (the four vans, depot, containers, crews); get Instagram imagery and decide what to generate with Higgsfield (different things wrapped, palletised, per service).
- **Instagram images downloaded** via Chrome (fetch blob from the grid, download link; Ricky enabled downloads). 192 images (one per post, grid crop, 720 to 1448px square) in `instagram/` (gitignored, 47MB, named `kae-ig-NNN-<postcode>.jpg`). Best set: three-van fleet, depot Unit 1 with a container delivery, HGV container at the shed, forklift loading a container, crew wrapping, numbered storage crates, crated chairs, pallets of boxes, Euro Tunnel, vans at country houses and auction rooms (Bamfords, Capes Dunn, Duke's, East Bristol, Lorfords visible). Both **Unit 1 and Unit 3** appear on signage in photos. Several feed images are leaflet graphics (some AI): not used. Originals from the client would be sharper; these are grid crops.
- **Higgsfield (5 images, gpt_image_2_6, 2 credits each, 3:2 high 2k):** `wrap-painting`, `pallet-wrap`, `crate-clock`, `container-pack`, `auction-pickup`. No logos or vans with branding; navy polos. Tagged "Illustrative" in the pages. `container-pack` not yet used on any page. Credits left about 1180.
- **Rebuilt directions in `prototype/`:** `a-fleet` (dark, full-width fleet hero, photo tiles) and `b-livery` (white-led, navy slab and red stripe from the van livery, collage hero, bento grid, two-column services). Both verified: every section height equals the viewport at a 680px-tall window, no sideways overflow. Round 1 archived in `prototype/_retired/`.
- **Flags to confirm with the client:** fleet size (posts say "4 vans" but are undated), "HGV container deliveries straight into the depot" (B caption; photos show it, wording is mine), palletising as a service (no caption states it; shown because a photo set exists), storage terms.
- **Not done:** R2 upload and Vercel publish, inner pages, questionnaire, Instagram runs feed.

## Progress 2026-11-22 (round 3): Livery chosen, built out and published

- **Decision:** Ricky chose **Livery** (`prototype/b-livery`). "A proper operation" replaced with "Full service, start to finish" (nav label "Full service" was later replaced by the standard Services / On the road / About / Contact nav).
- **Pages (13):** home, services hub, 8 service pages (auction collections, UK & Europe transport, container packing, crating, fine art packing, palletised loads, storage, removals & clearances), runs, about, contact. All generated by `prototype/build-livery.py` into `b-livery/` (with `site.css`); `index.html` is hand-authored. Every section fits the viewport at a 680px-tall window; no broken links or missing assets; no sideways overflow.
- **Published:** https://ka-exporters-proto.vercel.app (project `ka-exporters-proto`, not git-linked, noindex meta on every page, public alias). All 13 pages and `site.css` return 200; 17 images load, 0 broken. 17 assets (5.5MB) on R2 under `prototypes/2026-11-22_ka-exporters-prototype/assets/`.
- **To republish after edits:** the R2 rewrite changed the HTML in `b-livery/` to absolute R2 URLs. If you re-run `build-livery.py` the generated pages revert to relative `../assets/` paths. Then: `npx tsx tools/upload-prototype-assets.ts <prototype> --pages <b-livery/*.html list>` (idempotent, rewrites again), refresh `prototype/_publish/` (copy `b-livery/*` plus `assets-manifest.json`), and `npx tsx tools/publish-prototype.ts <prototype>/_publish --project ka-exporters-proto`. `_publish/` and the unpublished 28 local assets (including `hf/container-pack.jpg`) stay out.
- **Content status:** nothing invented. Visible yellow "confirm" flags on: experience wording, fleet size, storage terms and pricing, "from £70", palletised loads (whole page carries a "client must confirm this service exists" banner), insurance and shipping/customs arrangements, process steps and FAQ answers (generic drafts), run frequencies, opening hours. The contact form sends nothing.
- **Imagery in use:** Instagram grid photos (client-owned, client must confirm we may use them publicly) and 5 Higgsfield images tagged "Illustrative". Instagram images are grid crops; ask the client for originals.
- **Not done:** Instagram runs feed (sample data only), questionnaire, real build in `sites/ka-exporters`, domain and `info@` redirect, sending the URL to the client. Nothing committed to git.

## Progress 2026-11-22 (round 4): client documents published

- **Recipient:** Charlotte (daughter of the owner) is the contact who will answer and send things back.
- **Client note** (condensed client-document spine: 9 sections plus notes and appendix, no competitor sweep because there was none): https://docs.digitalconsultingservices.co.uk/ka-exporters/cd5e8222/ . Source `client-docs/client-note.md`; re-render with `client-docs/render-note.sh` (re-applies the hand-placed disclosure panel), then copy `client-note.html` to `docs-site/ka-exporters/cd5e8222/index.html`.
- **Questions page** (36 items in 6 groups: 20 Right/Change/Remove statements and 16 open boxes; answers saved in the browser, "Copy my answers" and "Email my answers to us" buttons): https://docs.digitalconsultingservices.co.uk/ka-exporters/aca1b6bf/ . Generated by `client-docs/build-questions.py` from the Graphic Kings checklist's styles and script; `__REPLY_TO__` is substituted when producing `questions.html`.
- **Reply address:** `mail@digitalconsultingservices.co.uk`. Ricky typed `digitalconsultingsevices.co.uk` (missing the "r"), which has no mail records, so the spelling was corrected. Change it in `build-questions.py`'s `sed` step and redeploy if that was wrong.
- **Deployed** with `vercel deploy --prod --yes` from `docs-site/` (project `dcs-docs`). Verified on the custom domain: both paths and `index.html` variants 200, `/ka-exporters/` and a wrong token 404, `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, no Google Fonts link, docs root lists nothing. `docs-site/README.md` table updated. **Not committed to git.**
- **Voice pass:** safety rules and the five voice traps were applied by hand (no em dashes, no "X, not Y" landings); the `humanizer` and `ricky-voice` skills were not run as separate passes.
- **Not done:** Charlotte has not been sent either link. The mailto body falls back to "answers are on my clipboard" when the text exceeds 1,800 characters, so the email path depends on the clipboard copy succeeding.
