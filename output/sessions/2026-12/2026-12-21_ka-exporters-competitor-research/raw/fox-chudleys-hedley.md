# Competitor research: Fox, Chudleys, Hedley Humpers

Researched 2026-12-21. These sites are comparators only. Everything under OBSERVATIONS is what the sites claim about themselves, taken from WebFetch extractions (a small model summarised each page). Word counts are the extractor's estimates. Quotes are as reported by the extractor and were not re-checked against raw HTML.

## 0. Which sites were chosen, and why

| Brief name     | URL used                                                                                                       | Why                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fox Removals   | https://www.fox-moving.com                                                                                     | `foxremovals.co.uk` refused the connection (ECONNREFUSED). Search surfaced Fox Group (Moving and Storage) Ltd, trading as "Fox Moving & Storage": a UK removals, storage and commercial mover, family-run since 1971 and based in Cwmbran. I assumed this is the intended firm. This is an assumption.                                                                                           |
| Chudleys       | https://chudleyinternational.com (Chudley International / "Chudley Moving and Shipping", Wellington, Somerset) | `chudleys.co.uk` redirects to `chudleys.com`, which is **Chudleys dog food**. That is not a removals firm and I discarded it. The removals firm is Chudley International. Fox's About page says Fox acquired "Chudley's in Somerset" in 2020, so Chudley is likely now under Fox ownership. The Chudley site itself says "family run business" led by Mark Chudley, so the two sources conflict. |
| Hedley Humpers | https://www.hedleysgroup.com (Hedley's Group / Hedleys Humpers Ltd, London NW10)                               | `hedleyhumpers.co.uk` does not resolve. Search found "Hedleys Humpers Ltd" at NW10 6SX, a fine art / antiques / luxury relocation firm. `hedleysgroup.com/united-kingdom` gives the same NW10 address (3 St. Leonard's Road). Directory listings link the firm to Hedley's Group. I treated the Group site as the firm's own site.                                                               |

Pages that failed or were thin:

- `foxremovals.co.uk`: connection refused. `hedleyhumpers.co.uk`: DNS failure.
- `hedleysgroup.com/quote-request`: form fields did not load in the extract.
- `hedleysgroup.com/tiered-packaging-solutions`: extract truncated, so the tier names were not visible.
- Hedley footer was not captured (the extract came back truncated).
- Not fetched: Fox `/commercial-moving/office-relocation/`, `/crate-hire/`, the other Fox sub-pages, the Fox self-storage site (`foxselfstorage.com`), and all Fox country pages. Hedley `/climate-control`, `/warehousing`, `/mobile-containers`, `/museums`, `/fine-art`, `/interior-design`, `/long-distance-moves`, `/elite-white-glove` and the logistics pages were also not fetched.
- Chudley `/international-removals/` and country pages were not fetched, because they are out of scope for a UK comparator.

---

## 1. OBSERVATIONS

### 1.1 Fox Moving & Storage (https://www.fox-moving.com)

**Navigation tree (as observed on the homepage)**

- Get your quote `/get-a-quote/`
- Moving Home `/moving-home/`
- Moving Worldwide `/moving-worldwide/` > Australia, Canada, Europe, France, Japan, Mexico, New Zealand, Saudi Arabia, South Africa, USA, Rest of the World, Trade Services
- Commercial Moving `/commercial-moving/` > Business Storage, Crate Hire, Education, Health Services, Heritage (`/heritage-2/`), Office Clearance, Office Relocation, Private Sector, Reuse & Recycle, Specialist Services
- Storage `/storage-solutions/`
- Box Shop (external: foxselfstorage.com/shop/)
- Contact Us `/contact-us/` > About Us, then 11 branch pages: Bristol, Cardiff, Cwmbran, International, London, Newport, Salisbury, Southampton, Stourbridge, Swansea, Taunton
- Footer quick links: "Book a survey (online)", "Book a survey (in-person)", "Online move cost calculator", "Request a callback". Footer storage children: Domestic Storage, Self Storage (foxselfstorage.com).
- There is no standalone Antiques, Fine Art, Private Collections, Man-and-Van or Concierge page. House clearance is not a domestic service in the nav. The only clearance page is Office Clearance (commercial).

**How it separates the service lines**

- Removals: "Moving Home" (domestic), "Moving Worldwide", and "Commercial Moving".
- Antiques and fine art: no page of their own. The text sits under Commercial > Heritage and Specialist Services, and in an FAQ repeated across pages: "We specialise in moving pianos, antiques, fine art, and other delicate or bulky items." (`/commercial-moving/specialist-services/`, `/moving-home/`).
- Heritage page: an "in-house fine art and crating department" (reported paraphrase). It names no museums, has no case studies and gives no antiques-specific process.
- Storage: one page covering container, self-storage and specialist/business. Business storage sits separately under Commercial.
- Clearance: Office Clearance (about 120-150 words of core copy) plus Reuse & Recycle. No domestic or probate clearance page was observed.

**Depth of the pages fetched**

- `/moving-home/`: about 1,000 words of body copy and 17 FAQs. It has a 3-step process (survey, prepare, moving day). Packing options are full, part (breakables) or self-pack. Insurance is "standard liability" with optional "MoveProtect". A cost range of £350-£2,000 is given. Vehicles are described only as "modern fleet", with no vehicle types or sizes, and vehicles are tracked on the day. Quotes assume direct access and no more than one flight of stairs.
- `/storage-solutions/`: about 1,300-1,500 words and 20 FAQs. Container storage "from just £9 per week" in a temperature-controlled warehouse, and self storage "from £6 per week". The reported security wording is "24/7 CCTV and advanced alarm systems". Container pricing includes loss/damage cover. Self-storage access is "unlimited access during opening hours".
- `/commercial-moving/business-storage/`: about 300 words of specific copy. Units run from 15 to 200 sq ft, plus external 20ft steel containers. Access is for "registered key holders". No prices.
- `/commercial-moving/heritage-2/`: about 900-1,000 words of core copy, much of it the shared FAQ. Three customer reviews and no case studies. One of the three reviews mentions a broken lamp shade (the page includes this).
- `/commercial-moving/specialist-services/`: about 1,400-1,600 words. A 6-step process, cranes and lifting gear, and crate hire.
- `/commercial-moving/office-clearance/`: thin. It says it will clear "old furniture, surplus stock, redundant files, old electrical items, IT equipment" and covers data destruction. It names no solicitors, estates or landlords.
- `/commercial-moving/reuse-recycle/`: about 250-300 words of specific copy. It says Fox is a licensed waste carrier that will "recycle, donate or sell all of your unused and unwanted items", and names two partners (Bristol Waste Company, The Mattress Recycling People). It does not say Fox resells furniture itself.
- The 3 reviews (Mrs Dalton, Elizabeth Parry, Chris) are reused verbatim on at least the Moving Home, Heritage, Specialist Services, Reuse & Recycle and Office Clearance pages. The FAQ and review blocks repeat across pages as well.

**Positioning and evidence**

- "The Moving and Storage Experts"; "Professional moving services you can trust."
- Stats block: "1971 Family run for over 50 years", "98% Customer satisfaction on Trustpilot", "5.2M Boxes successfully moved worldwide", "11 Locations throughout the UK".
- Accreditations listed: BS EN 12522, BS 8522, FAIM Plus, ISO 9001/14001/27001, FHIO, FIDI, SafeContractor, BAR (with Advance Payment Guarantee logos), Euromovers, Self Storage Association UK (About page).
- About page: a company history with named directors. No case studies and no awards were listed.
- Audience: households, businesses, the public sector (education, health, heritage) and international movers.

**CTAs and enquiry routes**

- `/get-a-quote/` is a menu of four routes, not a form: book an online (video) survey, book an in-person survey, a UK cost calculator, and a form for international moves with no response time stated.
- Also "Request a callback", branch phone numbers, and a head office number (+44 (0) 1633 866923).

**Storage type:** All three types are offered. Container storage in Fox's own temperature-controlled warehouse (wooden containers, re-delivered), purpose-built self-storage units, and business storage. Marketed as a mix of container and self-storage rather than as a single secure indoor space.

**Furniture/antiques sales:** none observed. **Solicitor/estate-agent clearance:** none observed.

### 1.2 Chudley International (https://chudleyinternational.com)

**Navigation tree**

- Home
- UK Removals `/uk-removals/` > Our Removal Service, Manor & Country House Removals, Storage Solutions
- Worldwide `/international-removals/` > country pages (Cyprus, USA, Canada, Australia, NZ, South Africa, Dubai, Hong Kong, Thailand, Malaysia, Singapore, Worldwide Destinations), Vehicle Shipping, Preparation, Paperwork, Arrival
- Antique Shipping `/antiques-shipping/` > Our Shipping service, Antiques Fairs
- Other Services `/other-services/` > Storage Solutions, Bespoke Crate Making, Vehicle Shipping, Specialist Packing (the link is malformed as published)
- Currency, About us (> News), Contact Us
- Footer: Pet Shipping, Get a Quote, Privacy Policy
- Header button: "Get a Quote"

**How it separates the service lines**

- Removals: UK Removals, with a separate Manor & Country House Removals page.
- Antiques and fine art: its own top-level section (Antique Shipping), aimed at trade shipping. A dedicated `antiques@` email address is shown.
- Collections: no "private collections" page. The Manor & Country House page lists "safes, pianos, large artwork, and sculptures" as items it serves.
- Storage: a single page, listed twice in the nav (under UK Removals and under Other Services).
- Clearance, man-and-van, office moves, concierge: none observed.

**Depth of the pages fetched**

- `/uk-removals/`: about 550-650 words of core copy and no FAQ. Process: quote, survey, pack, load and transport. It lists vehicle types (large trucks, mid-sized trucks, vans) and says "Up to £50,000 of specialist removal insurance is included as standard" on UK moves. Standard equipment is named (furniture covers, wardrobe cartons).
- `/manor-country-house-removals/`: about 450 words. A surveyor produces an inventory with photographs, and an appointed foreman manages the move. No insurance mention on this page.
- `/storage_solutions/`: about 350-450 words. "Alarmed fully secure storage warehouse". Containers are "BAR approved" and heavy palletised items go on "purpose built pallet racking". CCTV, a gated estate and number-plate recognition cameras are mentioned on the Manor page. No pricing and no insurance mention. London customers are served by weekly part- or full-load transport to and from the home counties.
- `/antiques-shipping/`: about 500-600 words. Collection from UK/Europe including antique fairs, then packing, then groupage, airfreight or full container. An account manager tracks the shipment. A "Buyer's pack" (purchase order book, labels, tags) and a "Buyer's Account" are offered. It names dealers and interior designers, with a regular USA container service. Insurance appears only as a line item in "door-to-door", with no limits or claims process.
- `/bespoke-crate-making/`: about 350-400 words. The most detailed page: a 5-step crating process, ISPM 15 compliance, flat-pack or assembled crates, and example items (grandfather clocks, statues, stained glass, a model traction engine).
- `/other-services/`: about 185 words across specialist packing and crates.
- `/antiques-fairs/`: a fair collection schedule table. The extractor reported it labelled January to December 2020 with an "August 2019" heading, so it looks stale.
- `/about/`: about 250-300 words. Established 1994 in Somerset, "began by shipping fine art and antiques". The years-of-experience figures conflict (23 vs 25), and the footer reads "© 2026 Chudley International 2025". No case studies.

**Positioning and evidence**

- "Providing a world of experience in delivering high quality"; "We have 25 years experience in the safe shipping of antiques and fine art internationally."
- Evidence: Reference Line rating 9.4/10, a BAR reference, "Quality Assured" badge, an Ombudsman/ADR logo (the scheme is not named in the page text), BS EN 12522 and BS 8564 cited on the Manor and storage pages.
- Audience: domestic movers (including country-house owners), the antiques trade and shippers, and international movers.

**CTAs and enquiry routes**

- "Get a Quote" in the header and footer, plus a short "Get a Moving Quote" form: name, email, phone, property size, date, from/to country, how heard.
- `/get-a-quote/` also offers a longer "Quote Form" (about 30 minutes) and a Self Survey App (iOS/Android, about 15 minutes of photographing). No response time is stated.
- "Book a Home Visit" (phone) and "Book a Video Survey" (email). Phone 01460 55655, plus antiques@ and info@ emails.

**Storage type:** secure indoor warehouse using containers and pallet racking. It is not marketed as self-storage.

**Furniture/antiques sales:** none observed. The only buying-related feature is the trade "Buyer's Account" for paying vendors at fairs. **Solicitor/estate-agent clearance:** none observed.

### 1.3 Hedley's Group / Hedleys Humpers (https://www.hedleysgroup.com)

**Navigation tree (dropdown groups)**

- Residential: Local Removals, Long Distance Moves, International Relocations, Interior Design & Architects, Luxury Yacht Support, Private Jet Essentials
- Commercial: Antiques & Collectibles, Auction Houses, Exhibitions & Events, Film & Entertainment, Galleries & Showrooms (`/fine-art`), Interior Designers, Museums & Institutions, Retail Furnishings, Shipyards & Marinas
- Logistics: Road Transport, Global Sea Freight, Worldwide Air Freight, Tarmac Supervision, Customs Clearance, Elite White Glove
- Storage: Private Secure Rooms, Climate-Controlled, Warehousing & Distribution, Mobile Containers
- Value Added: Specialised Installation, Tiered Packing Solutions, Inventory Management, Private Viewing Rooms
- Contact Us: United Kingdom, EU, North America, South America, Caribbean, Arabian Gulf, Asia Pacific, South Pacific, a French site, Request a Quote

**How it separates the service lines**

- Residential removals and trade or institutional work sit in different menus. Fine art, antiques and collections are treated as sector audiences (Antiques & Collectibles, Auction Houses, Museums, Galleries) rather than as a service type.
- Storage is its own menu with four variants (private rooms, climate, warehousing, containers). Packing, inventory and viewing rooms are "value added", not bundled into removals.
- No house clearance, man-and-van or office-move pages were observed.

**Depth of the pages fetched**

- `/local-removals`: about 600 words, no FAQ. Packing options with a "tiered assessment" by fragility/size/value, optional debris removal, cranes/gantries/rigging, and insurance "tailored to the nature and value of your belongings". No vehicle specs.
- `/antiques-collectibles`: about 1,000 words. Dealer restocking and fair logistics, a "Buyers Books" process (buyers pay each dealer directly, purchases are tagged, Hedley's collects), and free purchase books. No insurance mention. It is a services page with no prices or packages.
- `/secure-rooms`: about 550 words. Private vaults with "24/7 surveillance with real-time monitoring", optional climate control, access by appointment, locations in London, Paris, New York and the Côte d'Azur. No insurance mention and no pricing ("requires a quote").
- `/viewing-rooms`: about 350-450 words of body copy. Rooms for showing items to clients, with climate control, lighting and monitoring. The extractor says it is for showing, not selling. The page offers "one-on-one viewings, exclusive exhibitions, or client presentations".
- `/tiered-packaging-solutions`: about 550 words. A range from "protective blanket wrapping to full museum-grade crating", with item-by-item material lists (fine art, glass and china, mirrors and marble, furniture, sculpture, pianos). Tier names were not visible (extract truncated).
- `/inventory-management`: about 600-700 words. Items are "digitally catalogued, photographed, and condition-checked" with barcodes and records of dimensions, materials and provenance. The extractor says the page names no portal and refers to real-time tracking through "secure channels".
- `/auction-houses`: about 1,000 words. A 6-stage process from intake and condition reporting to post-sale delivery.
- `/united-kingdom`: about 650 words. A London NW10 address, phone and email, hours (Mon-Fri 8:30-5:30) and "Visit by appointment only". UK regional coverage is listed by area.

**Positioning and evidence**

- "Delivering Excellence Worldwide Since 1973"; "Local Expertise / Global Reach"; "100+ Cities Serviced Weekly". Described as "a family-owned fine art, antiques, and luxury relocation specialist".
- Other claims: "museum-grade systems" (antiques page). No accreditations, reviews or case studies were visible in the extracts; the homepage extract was truncated, so they may exist elsewhere.
- Audience: dealers, auction houses, galleries, museums, interior designers, film/entertainment, yachts and private jets, and private clients.

**CTAs and enquiry routes**

- A single route: "Request a Quote" / "Start a Quote Here" to `/quote-request` ("Every move begins with a conversation"). The fields were not visible. A short "send us a quick message" form on every page.
- Each page carries a different themed CTA label ("Explore Your Options", "Learn How We Protect", "Discover The Art of Placement"). The `/quote-request` page lists no phone or email. Phone and email appear on the UK contact page.

**Storage type:** private secure rooms (vaults) and optional climate control, plus warehousing and mobile containers. It is not marketed as self-storage. Access is by appointment with white-glove retrieval.

**Furniture/antiques sales:** none. It is a logistics and handling service, plus viewing rooms for showing items. **Solicitor/estate-agent clearance:** none observed.

---

## 2. INFERENCES

(My reading of the observations. These are not facts about any firm.)

1. None of the three offers a mainstream "house clearance" product, a probate/solicitor route or an antiques sales shop, based on the pages fetched. I could not confirm absence on pages I did not fetch, so this is a gap in what I saw rather than proof.
2. Fox and Chudley both appear to run antiques as a trade or specialist line sitting behind general removals. Fox hides it in FAQ and commercial pages. Chudley gives it top-level nav but aims it at shippers and dealers, not UK private collectors.
3. Hedley's organises by audience and add-on service, which reads as high-end and bespoke. Its copy is richer in specifics (item-by-item materials, condition reporting, viewing rooms) but gives no prices, accreditations or reviews on the pages seen.
4. Fox's strength is credibility evidence (many accreditations, a stats block, FAQs, pricing anchors). Its weakness is that pages repeat the same FAQ and reviews, so each sub-page is thin on unique content. Office Clearance's core copy is about 120-150 words.
5. Chudley's site has stale or inconsistent details (2020 fair schedule, conflicting years, malformed nav link). A well-maintained page is a differentiator by comparison.
6. Fox publishing storage prices (£6 and £9 per week) and a removals cost range makes the others' "request a quote" approach look opaque.
7. The Fox/Chudley ownership link (from Fox's About page) suggests a possible consolidation of the Somerset antiques-shipping specialism under a larger brand. This is unverified beyond Fox's own statement.

## 3. RECOMMENDATIONS

(For KA Exporters' planning. All are suggestions, not facts.)

1. Give antiques, fine art and private collections their own top-level pages with a real process (survey, condition notes, packing tier, crating, transit, delivery, placement). Fox buries this in FAQs and Chudley frames it as export only. Hedley's treats it as a headline audience.
2. Adopt a Hedley-style packing "ladder" (blanket wrap through to crated) with materials listed per item type, and a Chudley-style crate-making page with a numbered process. Pair them with a plain statement of insurance cover and limits. Chudley's "up to £50,000 as standard" is the most specific wording observed, and the others omit it on their antiques pages.
3. Describe storage precisely and say which type it is (secure indoor warehouse vs self-storage vs container). Show security, access arrangements, and whether insurance is included. Publish at least a "from" price like Fox does, if KA Exporters is willing.
4. Offer more than one enquiry route: a short form plus survey options (video, home visit, photo-based self survey) as Chudley and Fox do. State a response time, which none of the three does.
5. Build a clearance page aimed at solicitors, probate and estate agents. None of the three offers one, which is an opportunity. Use unique copy per page, avoiding Fox's repeated FAQ/review blocks.
6. Evidence: use case studies with named, permitted detail, and real reviews, ahead of generic stats. None of the three shows case studies on the pages I read. Only claim accreditations that KA Exporters actually holds.
7. Structural patterns worth borrowing: Fox's "Get a quote" hub (four routes) and stats strip; Hedley's audience-based nav and per-page process stages; Chudley's Antiques Fairs calendar idea (keep it current or omit it). Keep nav labels in plain terms.
8. If furniture/antiques sales are planned, there is no pattern to copy here. Design that section from first principles and keep it visually separate from removals.
