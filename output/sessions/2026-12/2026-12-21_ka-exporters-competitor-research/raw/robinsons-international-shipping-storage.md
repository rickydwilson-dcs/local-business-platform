# Robinsons Relocation (robinsonsrelo.com): international relocations, specialist shipping, storage. Deep read, 2026-12-21

Comparator only. Everything below is what the site claims about itself. None of it is fact about KA Exporters, and none of it is verified beyond what the pages say.

Builds on `abels-robinsons.md` and `robinsons-recheck.md` (not repeated: nav tree, accreditations list, address list, the finding that Robinsons is a general removals firm).

## Method

- URL list taken from `page-sitemap.xml` (117 URLs), filtered to the three areas. 51 pages fetched live with curl and stripped to text. Every one returned HTTP 200. The first fetch of `/storage/car-storage/` returned 520, but a retry returned 200 and it is included.
- Word counts are the main body only, with nav and footer removed. Self-storage pages carry the same 11 Google reviews, which adds about 500 words to each. I have noted that where it matters.
- Added by me beyond the client's three areas because they sit in the nav under them: `/european-removals/*`, `/expert-packing-services/`, `/calculators-for-trade/`, `/video-survey/`, `/move-manager/`, `/long-term-storage/`.
- Not read: `/self-storage/self-storagetsandcs/` (about 6,000 words of T&Cs, only skimmed via the FAQ), blog posts, `/relocation-services/` (covered in the earlier note).
- Not found: no page for Japan, no container-loading/crating page, no antiques/fine-art insurance page, no customs-paperwork page beyond `/borders-customs/`.

---

## OBSERVATIONS

### 0. Where each area actually lives

- "International relocations" = `/international-removals/` hub plus 4 service sub-pages plus 8 country pages plus Moving to the UK. Household moves, not trade shipping.
- "Specialist shipping" = `/specialist-shipping/` (nav) which is a thin trade page. The real trade content is two pages outside the main nav: `/worldwide-shipping/` and `/worldwide-shipping/antiques/`, linked from it/the homepage, plus `/calculators-for-trade/` (footer only).
- "Storage" = two separate products on separate nav branches: `/storage/` (warehouse, managed, container-based, 3 sites) and `/self-storage/` (Abingdon only, unit rental).

### 1. Specialist shipping / trade shipping (4 pages)

| URL                             | Nav label                                     | Words | What it explains                                                                                                                                                                                                                                          |
| ------------------------------- | --------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/specialist-shipping/`         | Specialist shipping                           | ~280  | Trade pitch for antique and reproduction furniture dealers. Bullet list of benefits of "regular worldwide packing and shipping". No process, no destinations, no packing method, no insurance. Generic "Why choose Robinsons" block and four-card repeat. |
| `/worldwide-shipping/`          | none in main nav (title "Worldwide shipping") | ~470  | Door to door; customs; seven-working-day dispatch; partner network; monthly USA containers; BIFA terms.                                                                                                                                                   |
| `/worldwide-shipping/antiques/` | none in main nav                              | ~405  | Dealer cash-flow argument; 7-bullet benefit list incl. air freight and expert packing.                                                                                                                                                                    |
| `/calculators-for-trade/`       | footer "Trade calculators"                    | ~230  | Two online tools: trade export calculator and agent rate calculator.                                                                                                                                                                                      |

Detail and quotes (all under 25 words):

- `/specialist-shipping/`: "Robinsons is one of the most trusted international shipping and container shipping companies in the UK." Bullets: "Dedicated distribution centers", "Reduced lead times benefit your customers", "Freedom to buy and ship as required", "Frequent shipments eliminate the need for unnecessary storage".
- `/worldwide-shipping/`: "Whether a single fragile item or a full container load, we provide a safe and efficient packing and shipping service." Collection "from any address in the UK or Europe" to "anywhere in the world, whether it's Manchester, Moscow or Matsuyama". "We also attend to all the customs formalities in the UK and any port in the world we ship to." "We can collect from the manufacturer or dealer and pack, load and ship out from the UK within seven working days. There's no delay waiting for other consignments to complete the container." Network: "over 260 independent companies in more than 70 countries, covering 58 languages". "Every month Robinsons International dispatch dedicated containers to the USA." Audience named: "overseas buyers, private collectors, interior designers and furniture manufacturers". Terms: BIFA Standard Trading Conditions 2005 Edition.
- `/worldwide-shipping/antiques/`: "Robinsons can help you to achieve all of these aims." Benefits: "Air freight service when timing is crucial", "Expert packing minimises risk", "Our professional knowledge assures quality", "Door to door – a more cost effective service". "Regular service guaranteed" heading.
- `/calculators-for-trade/`: trade export calculator = "real-time system … including online ordering and live shipping schedules". Agent rate calculator = "24/7 quoting tool, handling all UK import modes – build your groupage container, get a real-time quote, and book directly online." Only transactional route on the whole site.
- **What these pages do NOT say:** no crating or case specification, no packing materials list, no named item types beyond "antique and reproduction furniture", no insurance or liability limits, no transit times, no prices, no destination list (apart from the monthly USA containers), no Japan, no photographs described, no case study or testimonial (grep for "case study"/"testimonial" across all 51 pages found nothing).
- CTA on all four: "Call us / Send us a message / Request a video survey" block, plus the persistent "Make an Enquiry" multi-step form and free number 0800 521 541. The two `/worldwide-shipping/` pages add a direct line "+44 (0)1235 55 22 90". The spec-shipping page itself uses the generic branch numbers.
- Content quality flag: the "Why choose Robinsons" block on these trade pages is the consumer-removals boilerplate ("make moving house as simple for you as possible"). Same four paragraphs repeat on almost every page.

### 2. International removals (household) — hub and service pages

| URL                                                   | Nav label                | Words  | What it explains                                                                                               |
| ----------------------------------------------------- | ------------------------ | ------ | -------------------------------------------------------------------------------------------------------------- |
| `/international-removals/`                            | International removals   | ~1,640 | Hub. Global Move Manager, survey-to-quote in 48 hours, 6-step process, storage, car/motorbike options, 3 FAQs. |
| `/international-removals/moving-overseas/`            | Moving overseas          | ~1,270 | The clearest service-options page: packing tiers, container types, air, vehicles, storage.                     |
| `/international-removals/borders-customs/`            | Borders & customs        | ~600   | Customs help. Mostly points to FIDI customs guides.                                                            |
| `/international-removals/international-protection/`   | International protection | ~770   | Packing, move manager, marine insurance, Advance Payment Guarantee, FAQs on liability, fumigation.             |
| `/international-removals/frequently-asked-questions/` | FAQs                     | ~1,490 | 26 questions. The most detailed page on the site for process, paperwork, transit table.                        |
| `/international-removals/moving-to-the-uk/`           | Moving to the UK         | ~830   | Inbound moves, checklist download.                                                                             |

Process and options (hub + moving-overseas + FAQ):

- **Six-step process (identical on every page):** "We quote your move / We schedule your move / We pack and load / We deal with customs / We keep you informed / We deliver at destination." Only headings, no sub-detail under each step.
- **Survey and quote:** free home survey; "You should receive your tailored quotation within 48 hours of your survey." Video survey (15 minutes, phone or tablet, "We do not record, store or share any video content with 3rd parties", quote in 48 hours). "We don't have standard pricing, so you won't end up paying for services you don't need." No prices anywhere.
- **Lead time:** "We recommend you get a quote at least 12 weeks prior to your move" (FAQ). The USA page says 8 to 12 weeks. Inconsistent between pages.
- **Packing tiers:** "Full home pack", "Breakables only", "Pack yourself" (they will advise on materials and can supply them). FAQ: "we strongly recommend the 'full export pack' option" because "increased insurance cover and greater physical protection". Extras at pre-planned charge: disconnect appliances, remove pictures, take down curtains.
- **Container options (moving-overseas):** own container ("Loaded and sealed at your home under your supervision … driven directly to the port"); shared/groupage ("cost-effective but does take a little longer to consolidate"); air freight, with the suggestion of "a combination of a small air shipment, and for less urgent items to arrive by sea". FAQ: "Which is better, groupage or full container load? … Full container load is generally faster."
- **Frequency claims:** "Our weekly overseas shipping"; "Weekly shipments to all major countries" (international-protection page); India page says "Monthly shipments to all major cities". Weekly vs monthly differs by destination.
- **Transit times.** Hub/moving-overseas list: "3 to 8 weeks to New York and Toronto; 5 to 10 weeks to Vancouver; 6 to 10 weeks to Los Angeles and San Francisco; 8 to 12 weeks to Perth, Melbourne, Sydney…". FAQ table sole-use vs shared: Australia/NZ 7-8 vs 10-12 weeks; Canada East 4-5 vs 6-8; Canada West 5-7 vs 6-8; USA East 4-5 vs 8-10; South Africa 6-7 vs 8-10. Country pages: Dubai FCL 5-7 / groupage 9-11; Hong Kong, India, Singapore, South Africa FCL 6-8 / groupage 10-12. USA page: New York 3-8, Miami 4-8, LA 6-10. The USA numbers differ between the hub/FAQ/USA pages (e.g. NY 3-8 vs East coast sole-use 4-5).
- **Destination handling:** "Trusted, experienced overseas partners carry out your destination services on our behalf" who are FIDI and/or OMNI and "FAIM 3.1 Top Performers" (FAQ) / "FAIM 3.4" (USA page). Partner unloads, and "Where agreed, they will unpack and remove the packing materials".
- **Customs and paperwork:** "Your dedicated Global Move Manager … will even complete the customs paperwork for you." They advise on "prohibited items, any local port fees". Borders page: "We've been moving people abroad since the 1960's". It links to FIDI country customs guides rather than listing rules itself. FAQ items: customer usually has to attend customs clearance; containers can be opened for inspection ("customs officials reserve the right to inspect goods anywhere in the world"); food generally not permitted, alcohol allowed with duty; indicative destination charges given in the quote. No named forms except Canada's Form BSF186.
- **Insurance and liability:** international-protection page offers "a Marine Insurance Policy for overseas relocations" and an "Advanced Payment Guarantee scheme that protects all customer pre-payments". FAQ is blunt that their standard liability is limited: "Our standard contract conditions (BAR conditions) specifically limit our liability" and the customer is "strongly advised to take out an All Risks insurance policy". Explains general average. No cover limits or prices.
- **Fumigation / quarantine:** named for Australia and New Zealand (DAFF, MAFF). Australia page: items must be "completely free of dirt"; pressure-wash or steam-clean outdoor items.
- **Storage tie-in:** "Packed under your supervision / Accompanied by a full inventory and insurance / Available for long or short term periods". Access with "48 hours notice" (FAQ). Storage in "Birmingham, Basingstoke, and Oxford". Moving-overseas page says "secure storage facilities, in the U.K and overseas".
- **Vehicles:** sole-use container, shared container with own compartment, or RoRo. Cars cannot have household goods packed inside.
- **Wooden cases:** only mentioned on the packing page (`/expert-packing-services/`, "purpose-made wooden cases") and not on any international page.
- **CTAs:** "Request a free home survey and tailored quotation", "Book your free Home Survey", "Move your way", the Make-an-Enquiry form, free numbers that vary by page (0800 521 541, 0333 255 1135 on international-protection, 0808 302 4342 on the FAQ page). Three different international phone numbers.

### 3. International: country pages (9 pages, 1,000 to 2,400 words each)

Template: intro with FIDI/OMNI line, shipping options (groupage / FCL / air), 6-step graphic, "top 4 priorities" block (Immigration, Home, Schools, Healthcare), FAQ with transit times and a link to the FIDI customs guide. Much of it is expat lifestyle copy, not shipping.

| URL                            | Words  | Distinguishing content                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/moving-overseas/moving-usa/` | ~1,550 | "Last year, we helped more than 500 UK families move to America." NVOCC disclosure: "authorised member and agent of The Movers Trading Club Ltd (MTC) … registered with the US Federal Maritime Commission (FMC)", org no. 027552. Regular shipments to New York, Miami, LA, San Francisco. Three modes explained (groupage, FCL, air). Food needs pre-clearance; alcohol needs a full inventory ("you might be best to leave it in the UK"). |
| `/australia/`                  | ~2,380 | Longest page. "Last year, we helped hundreds of families". Quarantine, cleaning outdoor items, five city sub-sections, pets, visas, schools.                                                                                                                                                                                                                                                                                                  |
| `/canada/`                     | ~1,620 | Groupage/FCL/air explained. Form BSF186 duty-free import for new immigrants. Pet entry rules. Toronto, Vancouver, Montreal.                                                                                                                                                                                                                                                                                                                   |
| `/dubai/`                      | ~1,340 | Groupage/FCL/air. FCL 5-7 weeks, groupage 9-11.                                                                                                                                                                                                                                                                                                                                                                                               |
| `/hong-kong/`                  | ~930   | Mostly template.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/india/`                      | ~730   | Monthly shipments. Mostly template.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `/new-zealand/`                | ~1,120 | "more than 135 families". Renting costs (NZ$650/week example). Pets.                                                                                                                                                                                                                                                                                                                                                                          |
| `/singapore/`                  | ~880   | Template. Copy error: the customs FAQ says "Hong Kong's regulations" on the Singapore page.                                                                                                                                                                                                                                                                                                                                                   |
| `/south-africa/`               | ~1,040 | In the sitemap but not in the nav (the nav lists 8 countries without it). Middle East to South Africa FAQ.                                                                                                                                                                                                                                                                                                                                    |

- **No Japan page**, and no Japan mention except "Matsuyama" in a list of example cities on `/worldwide-shipping/`.
- Volume claims are per-country, vague ("hundreds", "a steady stream") except USA 500+ and NZ 135+. No dates.
- No case studies or named client stories on any country page.

### 4. European removals (extra; 7 pages, 600 to 900 words)

Hub `/european-removals/` plus Belgium, France, Germany, Netherlands, Spain, Switzerland. Content: "Full load (when the truck is dedicated to you) and part load transport options", a long list of regular service countries, vehicles "comply with the 2025 EU Transport legislation", a "Special" (pick your date) vs "Shared Load" (agreed delivery window) option on France, and "helicopter delivery in the mountains" as a specialist example. Country pages are near-duplicates with the country name swapped.

### 5. Packing page (extra) `/expert-packing-services/` (~600 words)

Not in the main nav as far as I could see (appears in the sitemap and via links). "From heavy-duty boxes to bubble wrap and purpose-made wooden cases". "soft moving blankets, moving pads, and card protectors". FAQs on full vs breakables-only. It says "we advise taking out all-risks insurance". **Copy error:** its closing CTA is the self-storage number (01235 552277) and "get 50% off your first 4 weeks rent", which makes no sense on a packing page.

### 6. Storage: warehouse / managed storage (about 12 pages)

| URL                             | Nav label     | Words  | What it explains                                                                                                                                |
| ------------------------------- | ------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `/storage/`                     | Storage       | ~980   | Hub. Process, transport, packing, protection, six use cases, three local pages, SmartStore, FAQs.                                               |
| `/storage/furniture-storage/`   | (card on hub) | ~780   | Reasons incl. bereavement; hourly-rate Luton van with 2 men.                                                                                    |
| `/storage/documents-storage/`   | (card)        | ~600   | Collection under your supervision, "full inventory for each container". Retrieval mentioned.                                                    |
| `/storage/students-storage/`    | (card)        | ~640   | Student/holiday storage.                                                                                                                        |
| `/storage/business-storage/`    | (card)        | ~550   | Floor or racking space, stock, "collect, pack, store and re-deliver … across the UK and abroad".                                                |
| `/storage/car-storage/`         | (card)        | ~580   | "staffed during office hours … security alarmed out of hours and fully-insured around the clock".                                               |
| `/long-term-storage/`           | none          | ~500   | Choose / Book / Move; "inheriting valuable family belongings"; 100% recyclable packing paper, low-emission fleet; FAQs on length, size changes. |
| `/storage/oxford-storage/`      | (card)        | ~1,130 | Local landing page, longest. States access is "limited and notice … will be required" and points to self-storage for 24/7 access.               |
| `/storage/basingstoke-storage/` | (card)        | ~970   | Near-clone of Oxford with local name swapped; "What you can store with us" list.                                                                |
| `/storage/birmingham-storage/`  | (card)        | ~910   | Near-clone; phone listed is the Redditch number.                                                                                                |

Facts:

- **Model:** container-based. "Loaded storage containers are then stored away in one of our secure purpose built warehouses". Per-container inventory. Choice of "floor space or racking space". Customer can bring goods themselves or "full service" (quote for pack, removal and storage). "pack under your supervision and provide a full inventory for each container".
- **Security:** "24/7 security alarms, CCTV, and 24/7 fire reporting systems". "Access to our storage sites is by appointment only" and "full storage insurance cover" arranged. Access notice: 48 hours (international FAQ).
- **Vehicles:** "Robinsons lorries are designed to accommodate specific storage containers".
- **SmartStore:** low-cost option "could help you sell your home" (no detail on what it is).
- **Item types named:** furniture, documents/archives, cars, student items, seasonal, commercial/business, "everything from household items to furniture and tools".
- **Not named / not offered on these pages:** antiques, fine art, wine, pianos, climate control, humidity, inspection regime beyond "regularly inspected", condition reporting. "Valuables" appears only generically. No storage prices (two sites show prices only for packing materials).
- **Inconsistent claims:** years of experience given as "100+", "120", "125", "130" and "more than a century" on different storage pages; the long-term page says "committed to a sustainable … service in 2026". Birmingham page shows the Redditch phone number.
- **CTA:** "Call us today on 0800 521541 … or fill in our short form and we'll get back to you in one working day"; "Get a storage quote" button.

### 7. Storage: Abingdon self-storage (11 pages)

| URL                                                            | Nav label                   | Words (body, excl. reviews) | Content                                                                                                                                                                                                        |
| -------------------------------------------------------------- | --------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/self-storage/`                                               | Abingdon Self-storage       | ~900                        | Reviews block (167 Google reviews, rated Excellent), choose/your way/7-day access.                                                                                                                             |
| `/self-storage/our-rooms/`                                     | Our rooms                   | ~385                        | Five sizes: Locker 10 sq ft, Small 15-40, Medium 50-100 (2-bed house), Large 115-180 (3-bed), XL 200+ (5-bed). Per-size "Ideal for…".                                                                          |
| `/self-storage/why-store-with-us/`                             | Why store with us?          | ~1,000                      | Location (A34, Marcham Interchange), collection within 10 miles, clean/dry/pest-free, Self Storage Association UK member.                                                                                      |
| `/self-storage/how-it-works/`                                  | How it works                | ~1,100                      | 3 steps (choose, reserve free, move in); no fee to change move-in date; loading bay, passenger and goods lift, free trolleys.                                                                                  |
| `/self-storage/package-materials/`                             | Package & storage materials | ~510                        | Full price list: e.g. Moving Box (M) £3.95, Wardrobe Carton £12.50, Mirror Picture Pack £5.00, bubble blanket 3m £12.00, packing paper "Protecting valuables/silver" £8.00. Only page on the site with prices. |
| `/self-storage/faqs/`                                          | FAQs                        | ~3,700                      | 40+ questions (see below).                                                                                                                                                                                     |
| `/self-storage/business-storage/`                              | Business storage            | ~1,000                      | Archives, palletised goods, office furniture, online seller stock.                                                                                                                                             |
| `/self-storage/business-storage/document-and-archive-storage/` | Document & archive storage  | ~790                        | Archive shelving and boxes offered.                                                                                                                                                                            |
| `/self-storage/opening-hours/`                                 | Opening hours               | ~230 body                   | Mon-Fri 8am-6pm, Sat 8am-4pm, Sun 10am-2pm, bank holidays closed; Christmas hours table 2026-27.                                                                                                               |
| `/self-storage/contact-us-self-storage/`                       | Contact us                  | ~130                        | Form with room-size dropdown.                                                                                                                                                                                  |
| `/self-storage/self-storagetsandcs/`                           | Terms & conditions          | ~6,000                      | Not read in full.                                                                                                                                                                                              |

FAQ highlights:

- Cost: "The quote includes the storage costs only." Price not given in text; "please visit" a page for pricing.
- Insurance is compulsory: "customers must provide proof of insurance cover … or take out our bespoke enhanced liability cover". Price: "starts from £0.60 per day for £2,000 of cover". Cover "depends on the full new replacement value".
- Notice: 14 days by mail or email; leave clean, padlock removed; early leaving refunded pro rata.
- Security: "24 hour digital security with a twin alarm systems (one on the building and one on your individual storage unit)"; smoke and fire detection; perimeter fencing; "One unit, one key"; lock cutting £10.
- Access: 7 days a week; free parking; disabled access (lift, ramp, washroom).
- Prohibited list begins "food or perishable goods; plants; birds, fish, animals; combustible, flammable, explosive … liquids or gases". The earlier note recorded that the list also excludes "any item of high value requiring specialist storage (including… antiques, fine art or fine wines" (I did not re-confirm that exact line this pass; I saw only the first part of the list in the page text).
- Motor vehicles allowed if drained and battery disconnected. Food: sealed tins only. Items disposal: not offered. ID needed: photo ID.
- Promo copy varies: "50% off your first 4 weeks rent" on rooms, document and packing pages; "1 Week OFF your first 4 weeks rent" on the business page.

### 8. Cross-cutting: enquiry routes, trust, and evidence

- Persistent "Make an Enquiry" multi-step form (type select includes International removals / Storage / Self-storage), free phone 0800 521 541, "Request a video survey", "Call us / Send us a message" on every page. Four branch numbers in the footer. Trustpilot widget. No online quote for consumers, only for trade (calculators).
- Reviews: Trustpilot "Excellent" badge (count not read on-page); 11 Google reviews repeated on every self-storage page. **No named customer testimonials on any international or specialist shipping page.** No case studies, no photos described in the extracted text.
- One review mentions storing items "after the death of a relative in 2021" (self-storage page). It is the only bereavement-adjacent content in the three areas.
- Accreditation strip on most pages: BAR, FIDI, OMNI, BIFA terms (shipping page), Self Storage Association UK (self-storage).
- Copy reuse and errors seen: identical "Why choose Robinsons" block on ~40 pages; 6-step graphic repeated verbatim; Singapore/Hong Kong error; international-protection page's trust bar says "Specialist European division / service to Europe" on an international page; wrong phone number on Birmingham; packing page with a self-storage CTA.

---

## INFERENCES

1. The three client-flagged areas are mostly **household removals** content. The only goods-trade shipping content (antiques, dealers, regular dedicated containers, calculators) is about 1,400 words across four pages and has no practical detail (no crating, packing, insurance, transit times, item types).
2. The strongest transferable material is the **international household FAQ and options explanations** (groupage vs FCL vs air, transit tables, "who is at customs", fumigation, general average), because those questions apply equally to someone shipping antiques to the US.
3. Robinsons separates **managed storage** (appointment-only, container-based, inventory, insured) from **self-storage** (24/7-style unit access, you hold the key) and sends the customer to the right product by saying so on the local pages. That separation is useful, and the self-storage side explicitly excludes valuables (earlier finding), which suggests the managed side is where they would put antiques, but no page says so.
4. The country-page template is SEO scaffolding. About 60-70% of each page is shared. The distinct, useful parts are transit times, the quarantine/pre-clearance detail (Australia, USA) and named-form detail (Canada BSF186).
5. Inconsistency (weekly vs monthly shipments, 3 different phone numbers, 100/120/125/130 years, 3 slightly different transit tables) suggests content was copied across without a single source of truth. A reader looking for a firm that handles high-value goods would not find reassurance here.
6. The USA page's NVOCC/FMC disclosure is a real regulatory trust signal for US shipping and is rare in this sector's marketing.

## RECOMMENDATIONS (for KA Exporters; confirm every fact with the client before use)

1. **Do not mirror the structure.** Give "Shipping to the USA" and "Shipping to Japan" their own pages with real content, not template pages with a country swapped.
2. **Copy the pattern of explaining options in plain language:** full container vs shared container vs air freight, with a transit-time table for USA and Japan (only once the client supplies their own real figures), what each option suits, and what happens at customs on arrival.
3. **Add what Robinsons omits:** how items are crated or cased, what packing materials are used, what is and is not insured and by whom, what paperwork the customer needs (export/import documents, any antique-specific rules such as CITES for ivory or tortoiseshell items, which KA must confirm with its own specialists; I have not verified that rule set), and who handles clearance at the destination.
4. **Use one source of truth for numbers** (phone, years in business, transit times) and one enquiry route per page.
5. **Storage:** describe the product honestly in one sentence on the hub (managed indoor storage, what it takes, access by appointment or not, inventory, insurance) and list what is accepted, not just what is banned. Robinsons' size-to-contents table (`/self-storage/our-rooms/`) is worth emulating only if KA rents by size.
6. **Show evidence Robinsons does not:** named job write-ups with photos (a container being packed, a crated piece, a destination delivery), because none of the three areas has one.
7. **Consider a short regulatory/trust line** (company numbers, any registered carrier or trade body membership KA genuinely holds), in the style of the NVOCC disclosure on the USA page. Only if KA holds equivalent status.
8. Include a **photo/video survey route** (they offer a 15-minute video survey, claimed no recording or storage) as an enquiry option.

## Gaps in this pass

- `/self-storage/self-storagetsandcs/` not read in full; any liability caps or valuables clauses in the T&Cs are unchecked.
- Page text was extracted with a script; images, PDFs (customs checklist, countdown checklist) and form behaviour were not inspected, so "no photos or case studies" refers to extracted text only, not visual layout.
- Trustpilot review count and content not read from the live widget.
