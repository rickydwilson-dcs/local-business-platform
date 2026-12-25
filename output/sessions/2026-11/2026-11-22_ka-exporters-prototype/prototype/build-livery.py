#!/usr/bin/env python3
"""Generate the Livery inner pages (recommendation page set: hubs, storage cluster, shipping, clearance, furniture archive, FAQs, service pages, runs, about, contact) + site.css.
Run from anywhere: python3 build-livery.py. Writes into b-livery/. index.html is hand-authored and untouched.
Every claim is either evidenced (site, 2022 leaflet, Instagram captions) or carries a visible 'confirm' flag."""
import os, html
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "b-livery")
IMG = "../assets/img/"

PHONE1, PHONE2 = "07738 726774", "07561 711366"
EMAIL = "info@kaexporters.co.uk"
ADDR = "Unit 1, Lapwing Business Park, Wartling Road, Pevensey, East Sussex BN24 5BW"

def t(s): return s  # content is trusted/authored here
def todo(s): return f'<span class="todo">{s}</span>'

SERVICES = [
 dict(slug="auction-collections", title="Auction collections", img="hf/auction-pickup.jpg", ill=True,
  lead="Bought at auction, online or in the room? We collect from auction houses across the UK and deliver, store or ship it on.",
  short="Bought online or in the room, collected and delivered.",
  bullets=["Collections from auction houses across the UK, every week",
           "Online and in-the-room purchases, single lots or several",
           "Collections for overseas buyers, packed and shipped on",
           "Facebook Marketplace and eBay purchases collected too",
           "Items wrapped and secured for the journey"],
  steps=[("Tell us what you bought","The auction house, the lot numbers and when it needs to move."),
         ("We collect it on a run","Our vans pass auction houses across the country all week."),
         ("Delivered, stored or shipped","To your door, into our warehouse, or into a container.")],
  faqs=[("Can you collect from any auction house?","We cover auctions across the UK every week. Call with the sale details and we'll tell you whether a van is passing.", False),
        ("Do you collect for buyers overseas?","Yes. We regularly collect for overseas buyers, then pack and ship to them.", False),
        ("What does it cost?","UK delivery has started from £70. The price depends on size, weight and distance, so ask for a quote.", True)]),
 dict(slug="uk-europe-transport", title="UK & Europe transport", img="ig/van-country-house.jpg", ill=False,
  lead="Regular runs across the UK and into Belgium and France, for antiques, fine furniture and general loads, from a single item to a full van.",
  short="Regular runs, including Belgium and France.",
  bullets=["London most days, inside the M25 with ULEZ-compliant vans",
           "The Midlands and West Country every week, Scotland monthly",
           "Belgium and France collections, roughly monthly",
           "Antique fairs and trade collections along the way",
           "Space often available on return legs"],
  steps=[("Ask where we're heading","Check our runs or call. Many journeys have room on the way back."),
         ("We collect and wrap","Furniture covers, straps and packaging supplies on every van."),
         ("Delivered to the door","Stairs and tight access are part of the job.")],
  faqs=[("How often do you go to London?","Most days of the week, with two-man crews for deliveries inside the M25.", False),
        ("Do you go to Scotland and Europe?","Yes: Scotland monthly, and Belgium and France on regular trips. Ask for the next dates.", False),
        ("Can you take a single item?","Yes, from one box to a full van load.", False)]),
 dict(slug="container-packing", title="Container packing", img="ig/forklift-container.jpg", ill=False,
  lead="Antiques and furniture packed into 20ft and 40ft containers for shipping worldwide, wrapped, stacked and braced by the people who know the pieces.",
  short="20ft to 40ft, packed for shipping worldwide.",
  bullets=["20ft and 40ft containers, including 40ft high cube",
           "Wrapped, packed and professionally stacked",
           "Worldwide shipping, including Japan, Korea, America, Australia, India and China",
           "Boxes and double-wall cartons for smaller items",
           "Collection from auctions, fairs and private addresses to fill the load"],
  steps=[("Tell us what's going and where","We'll advise on a full or part container."),
         ("We collect and bring it to the depot","Everything is wrapped and checked in."),
         ("Packed, braced and sent","Loaded into the container and handed on for shipping.")],
  faqs=[("What size containers do you pack?","20ft and 40ft, including high cube.", False),
        ("Do you arrange the shipping line and customs?","Ask us: arrangements vary by destination.", True),
        ("Can you pack for overseas dealers?","Yes. Many of our container jobs are for overseas clients.", False)]),
 dict(slug="crating", title="Crating", img="hf/crate-clock.jpg", ill=True,
  lead="Bespoke wooden crates for valuable, fragile or awkwardly shaped pieces, built to protect them in transit and in storage.",
  short="Bespoke wooden crates for valuable pieces.",
  bullets=["Bespoke wooden crates built to the piece",
           "Antiques, artwork, furniture, sculpture and delicate items",
           "Domestic and international shipping",
           "Protection for transport and for storage",
           "Collection and delivery available"],
  steps=[("Tell us about the piece","Size, weight and where it's going."),
         ("We build the crate","Made to fit, padded and secured."),
         ("Collected, shipped or stored","Moved by our vans or sent overseas.")],
  faqs=[("Can you crate an odd-shaped piece?","That's what bespoke crating is for. Describe it and send a photo.", False),
        ("Is crating needed for overseas?","It depends on the piece and destination. We'll advise.", True),
        ("Can crated items be stored?","Yes, in our warehouse.", True)]),
 dict(slug="fine-art-packing", title="Fine art packing", img="hf/wrap-painting.jpg", ill=True,
  lead="Paintings, mirrors, clocks and delicate antiques wrapped and protected properly, from a single picture to a whole collection.",
  short="Paintings, mirrors and delicate pieces, protected.",
  bullets=["Specialist packing for antiques and artwork",
           "Protective wrapping to suit the piece and the journey",
           "Packaging supplies available",
           "Shipped from paintings to fine jewellery to furniture",
           "Packed by a team with long antiques-trade experience"],
  steps=[("Show us the piece","Photos, sizes and condition."),
         ("We wrap and protect it","Materials chosen for the item."),
         ("Collected, delivered or shipped","On our vans or as part of a container.")],
  faqs=[("What do you wrap with?","Materials depend on the piece. We'll advise when you ask for a quote.", True),
        ("Can you pack fragile glass and china?","Yes: china, glassware and delicate pieces are part of our regular work.", False),
        ("Is it insured in transit?","Ask us about cover for your piece.", True)]),
 dict(slug="palletised-loads", title="Palletised loads", img="hf/pallet-wrap.jpg", ill=True, pending=True,
  lead="Boxed and wrapped goods secured on pallets for freight and onward transport.",
  short="Wrapped and secured for freight.",
  bullets=["Goods boxed, wrapped and secured on pallets",
           "Loaded by forklift at our depot",
           "Suitable for onward freight or container loading"],
  steps=[("Tell us what you have","Quantity, weight and destination."),
         ("We box, wrap and palletise","Secured for handling."),
         ("Moved on","By our vans or into a container.")],
  faqs=[("What can be palletised?","To be confirmed with the client.", True)]),
]

PARENT = {'auction-collections':('antiques.html','Antiques and fine art'),'fine-art-packing':('antiques.html','Antiques and fine art'),'crating':('antiques.html','Antiques and fine art'),'container-packing':('shipping.html','Shipping overseas'),'uk-europe-transport':('services.html','All pages'),'palletised-loads':('service-uk-europe-transport.html','UK and Europe')}

HEAD = """<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{title} — K.A. Exporters</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css"></head><body>
<header><div class="wrap bar"><a href="index.html"><img src="../assets/logo/kae-logo.svg" alt="K.A. Exporters"></a>
<nav><ul><li><a href="antiques.html">Antiques &amp; fine art</a></li><li><a href="shipping.html">Shipping overseas</a></li><li><a href="service-uk-europe-transport.html">UK &amp; Europe</a></li><li><a href="storage.html">Storage</a></li><li><a href="clearance.html">Clearances</a></li><li><a href="antique-furniture.html">Antique furniture</a></li><li><a href="about.html">About</a></li></ul></nav>
<a class="tel" href="contact.html">Get a quote</a><details class="mnav"><summary>Menu</summary><ul><li><a href="antiques.html">Antiques &amp; fine art</a></li><li><a href="shipping.html">Shipping overseas</a></li><li><a href="service-uk-europe-transport.html">UK &amp; Europe</a></li><li><a href="storage.html">Storage</a></li><li><a href="clearance.html">Clearances</a></li><li><a href="antique-furniture.html">Antique furniture</a></li><li><a href="prices.html">Price guide</a></li><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li></ul></details></div></header>
"""

FOOT = """<footer><div class="wrap"><span><a href="faqs.html">FAQs</a> · <a href="runs.html">Where our vans are</a> · <a href="prices.html">Price guide</a> · <a href="privacy.html">Privacy</a> · <a href="cookies.html">Cookies</a> · <a href="terms.html">Terms</a> · <a href="services.html">All pages</a></span><span>© K.A. Exporters Ltd. Prototype for review, not live. "Illustrative" images are AI-generated.</span><span>Website by Digital Consulting Services Limited</span></div></footer></body></html>"""

def head(title): return HEAD.replace("{title}", html.escape(title))

def write(name, body):
    with open(os.path.join(OUT, name), "w") as f: f.write(body)

def cta():
    return f"""<section class="cta"><div class="wrap ctag"><div><h2 class="h">Ask for a quote</h2><p>Call, message or email. Tell us what it is and where it's going.</p></div>
<div class="ctab"><a class="btn r" href="tel:+447738726774">Call {PHONE1}</a><a class="btn w" href="contact.html">Contact page</a></div></div></section>"""

def page_hero(kicker, h1, lead, img, ill=False):
    tag = '<span class="il">Illustrative</span>' if ill else ""
    w = h1.rsplit(" ",1); h1u = (w[0]+" <b>"+w[1]+"</b>") if len(w)==2 else f"<b>{h1}</b>"
    return f"""<section class="phero"><div class="slab"></div><div class="stripe"><i></i></div><div class="wrap phg"><div><p class="kick">{kicker}</p><h1 class="h{" lg" if len(h1)>34 else (" md" if len(h1)>20 else "")}">{h1u}</h1><p class="lede">{lead}</p></div>
<figure class="pfig"><img src="{IMG}{img}" alt="">{tag}</figure></div></section>"""

# ---------- service pages ----------
for i, s in enumerate(SERVICES):
    banner = f'<div class="banner">{todo("Client must confirm this is a service they offer before this page goes anywhere")}</div>' if s.get("pending") else ""
    bl = "".join(f"<li>{b}</li>" for b in s["bullets"])
    steps = "".join(f'<li><b>{n}</b><span>{a}</span><em>{b}</em></li>' for n, (a, b) in enumerate(s["steps"], 1))
    faqs = "".join(f'<details><summary>{q}</summary><p>{a}{" "+todo("confirm") if c else ""}</p></details>' for q, a, c in s["faqs"])
    others = [x for x in SERVICES if x is not s and PARENT[x["slug"]][0]==PARENT[s["slug"]][0]][:3] or [x for x in SERVICES if x is not s][:3]
    rel = "".join(f'<a href="service-{x["slug"]}.html">{x["title"]}</a>' for x in others)
    body = head(s["title"]) + page_hero(f'<a href="{PARENT[s["slug"]][0]}">{PARENT[s["slug"]][1]}</a> / {s["title"]}', s["title"], s["lead"], s["img"], s["ill"]) + f"""
{banner}
<section class="detail"><div class="wrap dg"><div><h2 class="h">What's included</h2><ul class="ticks">{bl}</ul>
<p class="fine">{todo("Generic process steps and FAQ answers are drafts for the client to verify")}</p></div>
<div><h2 class="h">How it works</h2><ol class="steps">{steps}</ol></div></div></section>
<section class="faq"><div class="wrap fg"><div><h2 class="h">Questions</h2><div class="rel"><span>Also see</span>{rel}</div></div><div>{faqs}</div></div></section>
""" + cta() + FOOT
    write(f"service-{s['slug']}.html", body)

# ---------- runs ----------
regular = [("London","Most days of the week, inside the M25"),("Midlands","Every week"),("West Country","Every week"),("Scotland","Roughly monthly"),("Belgium & France","Roughly monthly")]
regular = [("London","Most days of the week, inside the M25"),("Midlands","Every week"),("West Country","Every week"),("Scotland","Roughly monthly"),("Belgium & France","Roughly monthly")]
fairs = ["Ardingly Antiques &amp; Collectors Fair","Kempton Park Antiques Fair","Newark International Antiques Fair","Malvern Antiques Fair","Battersea Decorative Fair"]
fl = "".join(f"<li>{x}</li>" for x in fairs)
# ---------- about ----------
about = head("About") + page_hero("About", "From the antiques trade, not just a courier", "K.A. Exporters Ltd was established in 2006 by people who spent more than thirty years buying and selling quality antiques around the world.", "ig/depot-unit1.jpg") + f"""
<section class="detail"><div class="wrap dg"><div><h2 class="h">Who we are</h2>
<p class="body">The founders worked the antiques trade for over thirty years, buying and selling quality pieces internationally, before setting up K.A. Exporters. They know how a piece should be handled because they have bought and sold them. {todo("Client to confirm wording on experience")}</p>
<p class="body">Today we run vans across the UK every week, collect from auction houses and antique fairs, pack containers for overseas clients, and store goods in our warehouse in Pevensey, East Sussex.</p>
<p class="body">We've shipped to Japan, Korea, America, Australia and India, and moved everything from paintings and fine jewellery to garden statuary.</p></div>
<div class="gal"><img src="{IMG}ig/crew-wrapping.jpg" alt="Our crew wrapping furniture"><img src="{IMG}ig/fleet-three-vans.jpg" alt="Our vans"><img src="{IMG}ig/storage-crates.jpg" alt="Our storage warehouse"><img src="{IMG}ig/forklift-container.jpg" alt="Loading a container"></div></div></section>
""" + cta() + FOOT
write("about.html", about)

# ---------- contact ----------
contact = head("Contact") + f"""
<section class="chero"><div class="wrap cg"><div><p class="kick">Contact</p><h1 class="h">Ask for a quote</h1><p class="lede">Tell us what it is, where it is and where it's going. We'll come back with a price. {todo("Opening hours to be confirmed")}</p>
<dl class="cd"><dt>Phone</dt><dd><a href="tel:+447738726774">{PHONE1}</a><br><a href="tel:+447561711366">{PHONE2}</a></dd><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a></dd><dt>Depot</dt><dd>{ADDR}</dd></dl></div>
<form class="form" onsubmit="return false"><label>Your name<input type="text"></label><label>Phone or email<input type="text"></label><label>What do you need moved, and where to?<textarea rows="5"></textarea></label><button class="btn r" type="button">Send enquiry</button><small>Prototype only: this form does not send anything yet.</small></form></div></section>
""" + FOOT
write("contact.html", contact)

# ======================================================================
# Recommendation pages (2026-12-23): hubs, storage cluster, shipping, clearance,
# antique furniture, FAQs. Source: output/sessions/2026-12/2026-12-21_ka-exporters-competitor-research/recommendation.md
# Rule: only client-stated facts are stated plainly; everything else is a visible "confirm" flag.
# ======================================================================
def tagil(ill): return '<span class="il">Illustrative</span>' if ill else ""

def card(href, title, short, img, ill=False, pend=False):
    return f'<a class="card" href="{href}">{tagil(ill)}<img src="{IMG}{img}" alt=""><div><h3>{title}</h3><p>{short}{" "+todo("confirm") if pend else ""}</p></div></a>'

def ticks(items): return '<ul class="ticks">'+"".join(f"<li>{b}</li>" for b in items)+'</ul>'
def steps_html(steps): return '<ol class="steps">'+"".join(f'<li><b>{n}</b><span>{a}</span><em>{b}</em></li>' for n,(a,b) in enumerate(steps,1))+'</ol>'
def faq_html(faqs): return "".join(f'<details><summary>{q}</summary><p>{a}{" "+todo("confirm") if c else ""}</p></details>' for q,a,c in faqs)
def rel_html(links): return '<div class="rel"><span>Also see</span>'+"".join(f'<a href="{h}">{t}</a>' for h,t in links)+'</div>'

def usecase(text, label="Example of how it can be used"):
    return f'<section class="usecase"><div class="wrap"><div class="uc"><span class="uct">{label}</span><p>{text}</p><small>Illustrative scenario, not a past job. {todo("Client to approve or replace")}</small></div></div></section>'

def build_page(fname, title, crumb, lead, img, *, ill=False, banner=None, cards=None, cards_title=None,
               left_title="What's included", left=None, right_title="How it works", right=None,
               faqs=None, rel=None, uc=None, fine="Draft content for the client to verify", cta_html=None, kicker_title=None):
    out = head(title) + page_hero(crumb, kicker_title or title, lead, img, ill)
    if banner: out += f'<div class="banner">{banner}</div>'
    if cards: out += f'<section class="hub"><div class="wrap"><div class="top"><h2 class="h">{cards_title}</h2></div><div class="cards">{cards}</div></div></section>'
    if left or right:
        out += f'<section class="detail"><div class="wrap dg"><div><h2 class="h">{left_title}</h2>{left or ""}<p class="fine">{todo(fine)}</p></div><div><h2 class="h">{right_title}</h2>{right or ""}</div></div></section>'
    if uc: out += usecase(uc)
    if faqs: out += f'<section class="faq"><div class="wrap fg"><div><h2 class="h">Questions</h2>{rel_html(rel) if rel else ""}</div><div>{faq_html(faqs)}</div></div></section>'
    out += (cta_html or cta()) + FOOT
    write(fname, out)

# ---------- 2. Antiques and fine art hub ----------
build_page("antiques.html","Antiques and fine art",'Antiques and fine art',
 "Collected, wrapped, crated and moved by people who come from the antiques trade. Furniture, paintings, clocks, mirrors and sculpture, from one piece to a whole collection.",
 "ig/crew-wrapping.jpg",
 cards_title="Everything for moving antiques",
 cards=card("how-we-pack.html","How we pack and crate","What happens from the first call to the loaded van.","ig/wrapped-bundles.jpg")
   +card("service-fine-art-packing.html","Fine art packing","Paintings, mirrors and delicate pieces, protected.","hf/wrap-painting.jpg",True)
   +card("service-crating.html","Crating","Bespoke wooden crates for valuable pieces.","hf/crate-clock.jpg",True)
   +card("service-auction-collections.html","Auction and fair collections","Bought online or in the room, collected and delivered.","hf/auction-pickup.jpg",True),
 left_title="Who this is for", left=ticks(["Buyers who have bought at auction, online or in the room","Collectors and dealers moving stock","Families moving or selling inherited pieces","Overseas buyers who need pieces collected, packed and shipped to them"]),
 right_title="How we work", right=steps_html([("Tell us what it is","Photos, sizes and where it needs to go."),("We collect and wrap or crate it","Materials chosen for the piece and the journey."),("Delivered, stored or shipped","By our vans, into our warehouse, or into a container.")]),
 uc="A buyer might win a mixed group of lots at a regional auction while living abroad. A van collects them across a few days, they are checked in at our depot, the fragile pieces are crated, and everything leaves together in one container.",
 faqs=[("Can you move a single piece?","Yes, from one item to a full load.",False),("Do you collect from auction houses?","Yes, across the UK every week. See auction and fair collections.",False),("Is my piece insured while you move it?","Ask us about cover for your piece.",True)],
 rel=[("how-we-pack.html","How we pack and crate"),("shipping.html","Shipping overseas"),("antique-furniture.html","Antique furniture we've found")])

# ---------- 3. How we pack and crate ----------
build_page("how-we-pack.html","How we pack and crate",'<a href="antiques.html">Antiques and fine art</a> / How we pack and crate',
 "The process in order, from the first photos to a loaded van or container. Written from how the work is done, so the client's own detail replaces the placeholders.",
 "ig/wrapped-bundles.jpg",
 banner=todo("Process detail below is a general outline. The client supplies the specifics (materials, crate construction, treatment for export) before this page is written for real"),
 left_title="Stage by stage",
 left=steps_html([("Assessment","We look at the piece or collection: size, weight, condition, where it is going. "+todo("how the assessment is done: photos, visit, both?")),
   ("Wrapping and protection","Materials are chosen for the piece, not applied by rote. "+todo("materials used")),
   ("Crating where needed","Bespoke wooden crates for valuable, fragile or awkward pieces. "+todo("crate build and export treatment, e.g. ISPM 15")),
   ("Loading","Pieces are loaded and secured in the van or container so they cannot move. "+todo("loading method")),
   ("Record","Pieces are checked in and out. "+todo("inventory or condition notes: does the client keep them?"))]),
 right_title="Real work", right='<div class="gal"><img src="'+IMG+'ig/crew-wrapping.jpg" alt="Crew wrapping furniture"><img src="'+IMG+'ig/crate-truck.jpg" alt="Crate being loaded"><img src="'+IMG+'ig/crated-chair.jpg" alt="A crated chair"><img src="'+IMG+'ig/forklift-container.jpg" alt="Forklift loading a container"></div>',
 faqs=[("What do you wrap with?","Materials depend on the piece.",True),("Do you build crates yourselves?","Yes: bespoke crates are part of the service.",True),("Can you pack for overseas?","Yes. See shipping overseas.",False)],
 rel=[("service-fine-art-packing.html","Fine art packing"),("service-crating.html","Crating"),("service-container-packing.html","Container packing")])

# ---------- 7. Shipping overseas hub ----------
build_page("shipping.html","Shipping overseas",'Shipping overseas',
 "Antiques and fine art packed and shipped worldwide: to Japan, Korea, America, Australia and India, from a single crate to a full container.",
 "ig/forklift-container.jpg",
 banner=todo("Country list is from the client's Instagram and differs from the old website. Client to confirm which countries she ships to"),
 cards_title="Shipping pages",
 cards=card("shipping-usa.html","Shipping to the USA","How it works, timings and what a buyer needs to do.","hf/container-pack.jpg",True,True)
   +card("shipping-japan.html","Shipping to Japan","The same, for Japan.","ig/container-hgv.jpg",False,True)
   +card("service-container-packing.html","Container packing","20ft to 40ft, packed for shipping worldwide.","ig/forklift-container.jpg")
   +card("antique-furniture.html","Antique furniture we've found","Pieces we've sourced and sold overseas.","ig/storage-crates.jpg",False,True),
 left_title="Container or part-load",
 left=ticks(["A full 20ft or 40ft container, packed and braced for one buyer or dealer","A part-load, where your pieces travel with others "+todo("confirm part-load is offered"),"Boxes and cartons for smaller items","Storage here at the depot until the shipment is ready"]),
 right_title="How it works", right=steps_html([("Tell us what is going and where","We advise on a full container or a part-load."),("We collect, pack and check in","Everything is wrapped and recorded at the depot."),("Loaded and handed on for shipping","Paperwork and the shipping line "+todo("what KA arranges and what the buyer arranges"))]),
 uc="A dealer overseas might buy across several auctions and fairs over a month. We collect as the lots are bought, hold them in storage, and ship them in one container when the load is full.",
 faqs=[("Which countries do you ship to?","Japan, Korea, America, Australia and India so far.",True),("Do you arrange customs and the shipping line?","Ask us: arrangements vary by destination.",True),("Can you ship straight from storage?","Yes, items held with us can go straight into a container.",True)],
 rel=[("storage-with-shipping.html","Storage with shipping"),("service-container-packing.html","Container packing"),("antique-furniture.html","Antique furniture")])

# ---------- 9, 10. Destination pages ----------
def dest(fname, country, img, note, lead):
    build_page(fname, f"Shipping to {country}", f'<a href="shipping.html">Shipping overseas</a> / {country}', lead, img, ill=img.startswith("hf/"),
     banner=todo(f"Timings, paperwork and duties for {country} are not stated until checked against official sources and confirmed by the client"),
     left_title="What to expect",
     left=ticks([f"Collection in the UK from auctions, fairs or private addresses","Packing and crating for the journey",f"Container or part-load to {country} {todo('confirm routes and ports')}",f"Typical transit time {todo('client to supply')}",f"Paperwork for {country} {todo('what is needed and who arranges it')}",note]),
     right_title="How it works",
     right=steps_html([("Tell us what you have","Pieces, sizes and your address overseas."),("We collect and pack","At the depot or from the sale."),("We ship it",f"To {country}. {todo('delivery to door or port')}")]),
     faqs=[(f"How long does shipping to {country} take?","Depends on the route.",True),(f"What does the buyer in {country} need to do?","To be confirmed with the client.",True),("Can you ship pieces I have bought at auction?","Yes, we collect and pack them, then ship.",False)],
     rel=[("shipping.html","Shipping overseas"),("service-container-packing.html","Container packing"),("antique-furniture.html","Antique furniture")])
dest("shipping-usa.html","the USA","hf/container-pack.jpg","Buyer, dealer or private: we ship to all three "+todo("confirm"),"Antiques and fine art collected in the UK, packed and shipped to America.")
dest("shipping-japan.html","Japan","ig/container-hgv.jpg","Regular shipments to Japan "+todo("client to confirm frequency"),"Antiques and furniture collected in the UK, packed and shipped to Japan.")

# ---------- 12. Storage hub ----------
SH_FAQ=[("Is this self-storage?","No. Your items are kept inside our warehouse and our team places them and brings them out. There is no unit key and no walk-in access.",False),("Can I visit my items?","There is no self-access. "+todo("how and when a viewing can be arranged, if at all"),False),("How long can I store for? Is there a minimum?","To be confirmed with the client.",True),("Are my items insured?","To be confirmed with the client.",True),("Can items be shipped abroad straight from storage?","Yes, that is a common use. See storage with shipping.",True)]
build_page("storage.html","Secure indoor storage",'Storage',
 "Your things are kept inside our warehouse in Pevensey, in a container or a fixed space. Secure, indoors and managed by our team. Not self-storage.",
 "ig/storage-bay.jpg",
 banner=todo("Only these are client facts: internal to the warehouse, secure, containers and fixed spaces, no self-access. Sizes, security detail and insurance are placeholders until the client supplies them"),
 cards_title="Two ways to store",
 cards=card("storage-containers.html","Container storage","Held in a container inside the warehouse.","ig/storage-crates.jpg")
   +card("storage-fixed-space.html","Fixed-space storage","An allocated area for larger or irregular items.","ig/storage-bay.jpg")
   +card("storage-antiques-fine-art.html","Antiques and fine art","How valuable pieces are stored.","ig/blanket-wrapped.jpg",False,True)
   +card("storage-with-shipping.html","With shipping, clearances and estates","Storage as part of a bigger job.","ig/depot-unit1.jpg"),
 left_title="Managed, not self-storage",
 left=ticks(["Kept inside our warehouse, not in a separate unit you rent","Our team places items into storage and retrieves them when you ask","No self-access: you do not hold a key or walk in","Security: "+todo("alarm, CCTV, locking, access control, fire: only what is true"),"Insurance: "+todo("what is covered while stored, and what the customer should arrange")]),
 right_title="How it works", right=steps_html([("Tell us what needs storing","How much, and for how long. "+todo("by phone, form, photos or survey?")),("We collect it and record what goes in","Collection "+todo("included or charged separately?")),("It is stored in a container or a fixed space","Depending on the size and nature of what you have."),("You ask for it back","We bring it out and deliver it, or load it for shipping. "+todo("notice period"))]),
 uc="A business might keep its exhibition stand and display kit with us between trade shows. We collect it after each show, store it, and deliver it to the next venue in time for the build.",
 faqs=SH_FAQ, rel=[("storage-with-shipping.html","Storage with shipping"),("clearance.html","House clearance"),("shipping.html","Shipping overseas")],
 fine="Wording, sizes and security are drafts for fact-checking (see storage-page-draft.md)")

def storage_sub(fname,title,lead,img,bul,steps,faqs,uc=None,banner=None):
    build_page(fname,title,f'<a href="storage.html">Storage</a> / {title}',lead,img,banner=banner or todo("Detail on this page is a placeholder until the client supplies it. Never described as self-storage"),
      left=ticks(bul),right=steps_html(steps),faqs=faqs,uc=uc,rel=[("storage.html","Storage overview"),("storage-with-shipping.html","Storage with shipping"),("contact.html","Ask for a storage quote")])
storage_sub("storage-containers.html","Container storage","Your items are held in a container inside our warehouse, packed and recorded when they go in.","ig/storage-crates.jpg",
 ["Container sizes: "+todo("client to supply"),"Dedicated to one customer? "+todo("confirm"),"What typically fits: "+todo("client to supply"),"Managed by our team, no self-access","Packed and recorded at check-in "+todo("how?")],
 [("Choose a size","We help you pick."),("We pack and load the container","At our depot or from your address."),("Retrieve all or part","Tell us what you want back. "+todo("part retrieval allowed?"))],
 [("Can I get part of the load back?","To be confirmed with the client.",True),("Can I add to it later?","To be confirmed with the client.",True)])
storage_sub("storage-fixed-space.html","Fixed-space storage","An allocated area inside the warehouse, for larger, irregular or high-volume items that do not suit a container.","ig/storage-bay.jpg",
 ["Space sizes: "+todo("client to supply"),"How areas are separated: "+todo("confirm"),"Suited to larger furniture, bulky pieces, dealer stock "+todo("confirm"),"Managed by our team, no self-access"],
 [("Tell us what you have","Sizes and quantity."),("We allocate a space","Marked out for you."),("Retrieve when you need it","With notice.")],
 [("How is a space marked out?","To be confirmed with the client.",True),("What is the minimum space?","To be confirmed with the client.",True)])
storage_sub("storage-antiques-fine-art.html","Storage for antiques and fine art","How valuable and fragile pieces are wrapped, recorded and kept while they wait.","ig/blanket-wrapped.jpg",
 ["How pieces are wrapped before storage: "+todo("confirm"),"Condition recorded at check-in: "+todo("confirm"),"Crated storage for the most delicate pieces","No climate-control claims unless the warehouse has it "+todo("confirm")],
 [("We assess and wrap","As for a move."),("We record and store","In a container or fixed space."),("Released when you are ready","Collected or delivered.")],
 [("Is the warehouse climate controlled?","To be confirmed with the client.",True)],
 banner=todo("Page only goes live if the client's handling for antiques differs from general storage. Otherwise fold into the storage overview"))
storage_sub("storage-with-shipping.html","Storage with shipping, clearances and estates","Storage as part of a bigger job: before export, after a clearance, or between buying a piece and sending it on.","ig/depot-unit1.jpg",
 ["Hold pieces here until a container is full, then ship together","Store the contents kept after a clearance","Hold lots bought at auction until the shipment is ready","One firm collects, stores, packs and ships"],
 [("We collect or clear","From auction, a house or a fair."),("We store it","In the warehouse."),("We ship or deliver","When you are ready.")],
 [("Can stored items go straight into a container?","Yes.",True),("Do you work with solicitors or estate agents?","To be confirmed with the client. No partnerships are claimed here.",True)],
 uc="After a house clearance, a family might want some furniture kept for a relative abroad. We hold it in storage until a shipment to them is arranged, then pack and send it.")

# ---------- 13. Clearance ----------
build_page("clearance.html","House clearance",'Clearances',
 "Full or part house clearances, handled with the care we give antiques, with storage and shipping on hand if some pieces are staying or going abroad.",
 "ig/blanket-wrapped.jpg",
 banner=todo("Scope to confirm with the client. This page describes clearance and shipping items out of houses only. Not a household removals page"),
 left_title="What's included", left=ticks(["Full and part house clearances","Careful handling of antiques and valuable items","Pieces to keep, sell or ship can be set aside "+todo("what is kept or sold, how it is priced"),"Secure warehouse storage if you need it","Shipping of pieces overseas if needed"]),
 right_title="How it works", right=steps_html([("Tell us about the house","What is there, where it is and by when."),("We clear it","Pieces sorted as agreed."),("Stored, shipped or taken on","As you decide.")]),
 uc="A family might need an inherited house emptied in two weeks. We clear it, set aside the antiques, store them, and ship any that are going to relatives abroad.",
 faqs=[("Can you clear a whole house?","Yes, full or part clearances.",False),("What happens to pieces of value?","To be confirmed with the client.",True),("Do you offer a free quote?","Call us for a quote.",False)],
 rel=[("storage.html","Storage"),("storage-with-shipping.html","Storage with shipping"),("shipping.html","Shipping overseas")])

# ---------- 17. Antique furniture archive ----------
lots = "".join(f'<figure class="lot"><img src="{IMG}furniture-{n:02d}.jpg" alt=""><figcaption><b>Lot KAE-{n:03d}</b><span>Piece, period, dimensions: {todo("to come")}</span><span>Where it went: {todo("only if client agrees")}</span><a href="contact.html">Enquire about a piece like this</a></figcaption></figure>' for n in range(1,10))
af = head("Antique furniture we've found") + page_hero("Antique furniture","Antique furniture we've found","Pieces we have found and sold over the years, with photographs and details. If you are looking for something similar, tell us.","furniture-03.jpg") + f"""
<div class="banner">{todo("Layout only. Photographs are from the 2022 pack, ownership to confirm. Titles, periods and dimensions to come. These are past lots, not stock for sale")}</div>
<section class="lotsec"><div class="wrap"><div class="top"><h2 class="h">Past lots</h2><p>An archive of pieces we have sourced and sold, mostly to auction houses and collectors overseas. It shows the range and standard we look for.</p></div><div class="lots">{lots}</div></div></section>
<section class="detail"><div class="wrap dg"><div><h2 class="h">Looking for something?</h2><p class="body">Tell us what you are looking for and we will keep an eye out. {todo("client to confirm she takes requests")}</p>{ticks(["Buyers, dealers and auction houses welcome","We can ship anywhere we ship to, see shipping overseas","Register interest to hear about new pieces "+todo("needs consent wording for UK GDPR and PECR")])}</div>
<form class="form" onsubmit="return false"><label>Your name<input type="text"></label><label>Item reference (pre-filled from a lot)<input type="text" value="KAE-003"></label><label>Country<input type="text"></label><label>Trade or private<select><option>Trade</option><option>Private</option></select></label><label>What are you looking for?<textarea rows="4"></textarea></label><button class="btn r" type="button">Send enquiry</button><small>Prototype only: this form does not send anything yet.</small></form></div></section>
""" + cta() + FOOT
write("antique-furniture.html", af)

# ---------- 16. FAQs ----------
def grp(title, faqs): return f'<div class="fgrp"><h2 class="h">{title}</h2>{faq_html(faqs)}</div>'
faqpg = head("FAQs") + f"""<section class="faqpage"><div class="wrap"><div class="top"><h1 class="h">Questions we get asked</h1><p>Grouped by service. {todo("Answers marked confirm need the client")}</p></div><div class="fgrid">
{grp("Collection and delivery",[("Can you collect from any auction house?","We cover auctions across the UK every week. Call with the sale details.",False),("Can you take a single item?","Yes, from one box to a full van load.",False),("How often do you go to London?","Most days, with two-man crews inside the M25.",False)])}
{grp("Packing and crating",[("What do you wrap with?","Materials depend on the piece.",True),("Can you crate an odd-shaped piece?","That is what bespoke crating is for. Describe it and send a photo.",False)])}
{grp("Shipping overseas",[("Which countries do you ship to?","Japan, Korea, America, Australia and India so far.",True),("Do you arrange customs and the shipping line?","Ask us: arrangements vary by destination.",True)])}
{grp("Storage",SH_FAQ)}
</div></div></section>""" + cta() + FOOT
write("faqs.html", faqpg)

# ---------- all-pages overview (replaces the old 8-service hub) ----------
def sec(title, links): return f'<div class="fgrp"><h2 class="h">{title}</h2><ul class="ticks">'+"".join(f'<li><a href="{h}">{t}</a></li>' for h,t in links)+'</ul></div>'
allp = head("All pages") + f"""<section class="faqpage"><div class="wrap"><div class="top"><h1 class="h">All pages in this prototype</h1><p>The structure from the recommendation. Review index, not a public page.</p></div><div class="fgrid">
{sec("Antiques and fine art",[("antiques.html","Hub"),("how-we-pack.html","How we pack and crate"),("service-fine-art-packing.html","Fine art packing"),("service-crating.html","Crating"),("service-auction-collections.html","Auction and fair collections")])}
{sec("Shipping overseas",[("shipping.html","Hub"),("service-container-packing.html","Container packing"),("shipping-usa.html","Shipping to the USA"),("shipping-japan.html","Shipping to Japan")])}
{sec("UK and Europe",[("service-uk-europe-transport.html","UK and Europe transport"),("service-palletised-loads.html","Palletised loads"),("runs.html","Where our vans are this week"),("admin-vans.html","Vans board admin screen (mock)"),("prices.html","Price guide (reckoner)")])}
{sec("Storage",[("storage.html","Hub"),("storage-containers.html","Container storage"),("storage-fixed-space.html","Fixed-space storage"),("storage-antiques-fine-art.html","Antiques and fine art"),("storage-with-shipping.html","With shipping, clearances and estates")])}
{sec("Everything else",[("clearance.html","House clearance"),("antique-furniture.html","Antique furniture we've found"),("faqs.html","FAQs"),("about.html","About"),("contact.html","Contact"),("privacy.html","Privacy policy"),("cookies.html","Cookie policy"),("terms.html","Terms and conditions"),("404.html","Page not found")])}
</div></div></section>""" + FOOT
write("services.html", allp)

# ======================================================================
# Round 2 (2026-12-23): vans board, reckoner, admin mock, policy pages, 404
# ======================================================================
build_page("prices.html","Price guide",'Price guide',
 "A rough idea of what a collection and delivery might cost, worked out the way we quote. A guide, not a quote.",
 "ig/van-country-house.jpg",
 banner=todo("Rules are the client's own quoting approximations (email, 2026-12-23). Client to confirm each rule and the wording before this goes anywhere"),
 left_title="Work it out", left="""<form class="form calc" onsubmit="return false" id="calc">
<label>First item<select id="c-first"><option value="std">Standard item</option><option value="big">Wardrobe or large table (two-man lift)</option></select></label>
<label>Further small items<input type="number" id="c-small" min="0" value="0"></label>
<label>Further medium items<input type="number" id="c-med" min="0" value="0"></label>
<label>Further large items<input type="number" id="c-large" min="0" value="0"></label>
<label class="chk"><input type="checkbox" id="c-lon"> Delivery in central London or the congestion area</label>
<div class="res"><span>Roughly</span><b id="c-out">£80 to £100</b><small>Indicative only. Excludes VAT, difficult access and anything not listed. Distance is not in the rules yet.</small></div>
<a class="btn r" href="contact.html">Ask for a real quote</a></form>
<script>(function(){var g=function(i){return document.getElementById(i)};function f(){var big=g('c-first').value==='big',lo=big?200:80,hi=big?200:100;
var s=+g('c-small').value||0,m=+g('c-med').value||0,l=+g('c-large').value||0;lo+=s*10+m*15+l*20;hi+=s*10+m*15+l*20;if(g('c-lon').checked){lo+=100;hi+=100}
g('c-out').textContent=lo===hi?'£'+lo:'£'+lo+' to £'+hi}
document.getElementById('calc').addEventListener('input',f);f()})()</script>""",
 right_title="How we work it out", right=ticks(["First item: about £80 to £100 "+todo("confirm"),"Each further item: about £10 to £20, by size "+todo("confirm size bands"),"Central London or congestion area: £100 per job "+todo("confirm"),"Wardrobe or large table: £200, two-man lift "+todo("confirm whether this replaces the first-item price"),"Not covered: VAT, awkward access, overseas shipping "+todo("confirm")]),
 faqs=[("Is this a quote?","No. It is a guide. Send us the details for a real price.",False),("Do these prices cover overseas shipping?","No. Overseas jobs are quoted individually. "+"",True)],
 rel=[("contact.html","Ask for a quote"),("service-uk-europe-transport.html","UK and Europe transport")], fine="Prices are approximations from the client")

# ---------- vans board (public) ----------
RUNS=[("Mon to Tue","Liverpool, Leeds, Peterborough, Nottingham","UK run",None),("Wed","Edinburgh auction, back via the A1","Space available","https://maps.app.goo.gl/example"),("Thu","Ardingly Antiques &amp; Collectors Fair","Fair",None),("Fri","London, inside the M25","London",None)]
rows="".join(f'<li><b>{d}</b><span>{r}{" · <a href=\'"+m+"\'>See the route</a>" if m else ""}</span><em>{t}</em></li>' for d,r,t,m in RUNS)
reg = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in regular)
runs2 = head("Where our vans are this week") + f"""
<section class="rhero"><div class="wrap rhg"><div><p class="kick"><a href="service-uk-europe-transport.html">UK and Europe</a> / Van runs</p><h1 class="h">Where our vans are this <b>week</b></h1><p class="lede">We announce our routes in advance, often with space on the way back. If it's on our route, we can collect it. {todo("Fed from a simple admin screen the client updates: see admin-vans.html")}</p><a class="btn r" href="contact.html">Ask about a route</a></div>
<div class="sheet"><div class="sh"><span>This week</span><span>Last updated: Mon 21 Dec</span></div><ul>{rows}</ul>
<small>Sample data for the prototype. Runs drop off automatically after their end date. A "See the route" link appears when the client attaches a Google Maps share link.</small></div></div></section>
<section class="regular"><div class="wrap rgg"><div><h2 class="h">When there is nothing posted</h2><p class="body">If no runs are listed, this is our usual pattern.</p><ul class="reg">{reg}</ul><p class="fine">{todo("Frequencies come from Instagram posts: client to confirm")}</p></div>
<div><h2 class="h">Fairs we cover</h2><ul class="ticks">{fl}</ul><p class="fine">We collect and deliver for fair buyers, and wrap and pack their purchases.</p></div>
<figure class="rimg"><img src="{IMG}ig/vans-road.jpg" alt="K.A. Exporters vans on the road"></figure></div></section>
""" + cta() + FOOT
write("runs.html", runs2)

# ---------- admin mock ----------
admin = head("Vans board admin (mock)") + f"""
<section class="adm"><div class="wrap"><div class="adm-t"><p class="kick" style="color:var(--red)">Prototype of the client's admin screen</p><h1 class="h">Update where the vans are</h1><p>Built phone-first: the client opens it on her phone, adds a run, and it is live on the homepage and the van runs page. {todo("Passcode-protected in the real build. Nothing here is saved or sent")}</p></div>
<div class="phone"><div class="ph-h">Van runs <small>Last updated Mon 21 Dec</small></div>
<ul id="ar">""" + "".join(f'<li><b>{d}</b><span>{r}</span><em>{t}</em><button type="button" class="x" aria-label="Remove">×</button></li>' for d,r,t,m in RUNS) + f"""</ul>
<form id="af" onsubmit="return false"><h3>Add a run</h3>
<label>From<input type="date" id="a-from"></label><label>To<input type="date" id="a-to"></label>
<label>Where<input type="text" id="a-where" placeholder="e.g. Carlisle, Glasgow"></label>
<label class="chk"><input type="checkbox" id="a-space"> Space available</label>
<label>Note (optional)<input type="text" id="a-note"></label>
<label>Google Maps share link (optional)<input type="text" id="a-map" placeholder="https://maps.app.goo.gl/..."></label>
<p class="err" id="a-err"></p><button class="btn r" type="button" id="a-add">Add to the board</button></form>
<p class="ph-f">Runs disappear after their end date. A reminder email goes out each Monday morning. {todo("reminder mechanism not yet investigated")}</p></div></div></section>
<script>(function(){{var $=function(i){{return document.getElementById(i)}};
function ok(u){{try{{var x=new URL(u);return x.protocol==='https:'&&(x.hostname==='maps.app.goo.gl'||((x.hostname==='www.google.com'||x.hostname==='google.com')&&x.pathname.indexOf('/maps')===0))}}catch(e){{return false}}}}
$('a-add').onclick=function(){{var w=$('a-where').value.trim(),f=$('a-from').value,m=$('a-map').value.trim(),e=$('a-err');e.textContent='';
if(!w||!f){{e.textContent='Add at least the dates and where.';return}}
if(m&&!ok(m)){{e.textContent='That is not a Google Maps share link.';return}}
var li=document.createElement('li');li.innerHTML='<b></b><span></span><em></em><button type="button" class="x">×</button>';
li.children[0].textContent=f+($('a-to').value?' to '+$('a-to').value:'');li.children[1].textContent=w+(m?' · route link attached':'')+($('a-note').value?' · '+$('a-note').value:'');li.children[2].textContent=$('a-space').checked?'Space available':'Run';
$('ar').appendChild(li);$('af').reset()}};
$('ar').addEventListener('click',function(ev){{if(ev.target.className==='x')ev.target.parentNode.remove()}})}})()</script>""" + FOOT
write("admin-vans.html", admin)

# ---------- policy pages + 404 ----------
def policy(fname,title,lead,pts,banner):
    build_page(fname,title,title,lead,"ig/depot-exterior.jpg",banner=banner,left_title="What it will cover",left=ticks(pts),cta_html="",fine="Placeholder outline")
policy("privacy.html","Privacy policy","How we use the details you send us. The platform template is adapted for this site.",["The enquiry form: what is collected and why","Any mailing-list or register-interest option, with consent wording "+todo("only if offered"),"Analytics and cookies, linked to the cookie policy","How long details are kept and who sees them "+todo("client to confirm"),"Your rights under UK GDPR and how to use them"],todo("Outline only. The template text is adapted at build, then checked by the client"))
policy("cookies.html","Cookie policy","Which cookies the site sets and how to change your choice.",["A list of cookies set and what each is for","How the consent banner works","How to withdraw consent"],todo("Outline only. Tied to the consent banner and analytics in the real build"))
policy("terms.html","Terms and conditions","The terms for carriage and storage.",["Liability and insurance","Claims and how to make one","Storage terms: notice, access, charges"],todo("Not ours to write. Legal documents: ask whether the client already has terms of carriage and storage, and have them reviewed"))
nf = head("Page not found") + f"""<section class="faqpage"><div class="wrap"><div class="top"><h1 class="h">We can't find that page</h1><p>Try one of these instead.</p></div><div class="fgrid">{sec("Popular",[("antiques.html","Antiques and fine art"),("shipping.html","Shipping overseas"),("storage.html","Storage"),("runs.html","Where our vans are"),("contact.html","Get a quote")])}</div></div></section>""" + FOOT
write("404.html", nf)

# ---------- site.css ----------
css = """:root{--navy:#2D3077;--ink:#101238;--red:#E30613;--sky:#E8ECFA;--wrap:1260px}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,system-ui,sans-serif;background:#fff;color:var(--ink);line-height:1.55}a{color:inherit}
.wrap{max-width:var(--wrap);margin:0 auto;padding:0 32px}.h{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;letter-spacing:-.02em;line-height:.98}
header{position:fixed;inset:0 0 auto 0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid #dfe3f3}
.bar{display:flex;align-items:center;justify-content:space-between;height:74px}.bar img{height:48px;display:block}
nav ul{display:flex;gap:28px;list-style:none;font-size:14px;font-weight:500}nav a{text-decoration:none}nav a:hover{color:var(--red)}
.tel{background:var(--navy);color:#fff;font-weight:600;padding:12px 20px;border-radius:99px;text-decoration:none;font-size:14px}
.btn{display:inline-block;padding:14px 26px;border-radius:99px;font-weight:600;text-decoration:none;font-size:15px;border:0;cursor:pointer;font-family:inherit}
.btn.r{background:var(--red);color:#fff}.btn.w{background:#fff;color:var(--navy)}
.todo{background:#fff3b0;color:#4a3d00;padding:1px 6px;border-radius:3px;font-size:12px;font-weight:500}
.il{position:absolute;top:10px;left:10px;z-index:3;font-size:10px;background:var(--red);color:#fff;padding:3px 9px;border-radius:99px;letter-spacing:.06em;text-transform:uppercase;font-weight:600}
.kick{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:#ffb3b8;margin-bottom:14px}.kick a{text-decoration:none}.kick a:hover{text-decoration:underline}
section{display:flex;align-items:center;min-height:100svh;padding:98px 0 40px;position:relative}
/* hero band */
.phero{overflow:hidden;background:#fff}.slab{position:absolute;inset:0 38% 0 0;background:var(--navy);clip-path:polygon(0 0,100% 0,82% 100%,0 100%)}
.phg{position:relative;z-index:2;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;width:100%}
.phero h1{color:#fff;font-size:clamp(40px,min(5.4vw,9vh),82px);max-width:11ch}.phero .lede{color:#dfe3ff;font-size:18px;max-width:440px;margin-top:20px}
.pfig{position:relative;border-radius:16px;overflow:hidden;box-shadow:0 22px 50px rgba(16,18,56,.28);height:min(66svh,560px)}.pfig img{width:100%;height:100%;object-fit:cover;display:block}
.banner{background:#fff3b0;padding:12px 32px;text-align:center}
/* hub */
.hub{background:var(--sky)}.top{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:22px}.top h1{font-size:clamp(40px,4.6vw,66px);color:var(--navy)}.top p{max-width:420px;font-size:15px;opacity:.8}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.card{position:relative;border-radius:14px;overflow:hidden;background:var(--navy);color:#fff;aspect-ratio:4/2.8;display:flex;align-items:flex-end;text-decoration:none}
.card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}.card:hover img{transform:scale(1.05)}
.card::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(16,18,56,.9),transparent 60%)}
.card div{position:relative;z-index:2;padding:14px 16px}.card h3{font-family:'Bricolage Grotesque';font-weight:800;font-size:21px;line-height:1.05}.card p{font-size:12.5px;opacity:.9;margin-top:4px}
/* detail */
.detail{background:#fff}.dg{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:start;width:100%}
.dg h2,.fg h2,.rgg h2{font-size:clamp(30px,3.4vw,46px);color:var(--navy);margin-bottom:18px}
.ticks{list-style:none}.ticks li{padding:11px 0 11px 34px;border-top:1px solid #d7dcf0;position:relative;font-size:16px}.ticks li:last-child{border-bottom:1px solid #d7dcf0}
.ticks li::before{content:"";position:absolute;left:0;top:15px;width:18px;height:18px;border-radius:50%;background:var(--red)}.ticks li::after{content:"";position:absolute;left:6px;top:19px;width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.steps{list-style:none}.steps li{display:grid;grid-template-columns:48px 1fr;gap:2px 14px;padding:16px 0;border-top:1px solid #d7dcf0}.steps li b{grid-row:span 2;font-family:'Bricolage Grotesque';font-weight:800;font-size:36px;color:var(--red);line-height:1}.steps li span{font-family:'Bricolage Grotesque';font-weight:800;font-size:21px;color:var(--navy)}.steps li em{font-style:normal;font-size:14.5px;opacity:.8}
.fine{margin-top:14px;font-size:13px}
.faq{background:var(--sky)}.fg{display:grid;grid-template-columns:.8fr 1.2fr;gap:64px;align-items:start;width:100%}
details{background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:10px}summary{cursor:pointer;font-weight:600;color:var(--navy)}details p{margin-top:10px;font-size:15px}
.rel{margin-top:6px;display:flex;flex-direction:column;gap:8px}.rel span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.6}.rel a{color:var(--navy);font-weight:600;text-decoration:none}.rel a:hover{color:var(--red)}
/* cta */
.cta{background:var(--navy);color:#fff;min-height:0;padding:56px 0}.ctag{display:flex;justify-content:space-between;align-items:center;gap:24px;width:100%}.ctag h2{font-size:clamp(30px,3.6vw,48px)}.ctag p{opacity:.85;margin-top:8px}.ctab{display:flex;gap:12px;flex-wrap:wrap}
/* runs */
.rhero{background:var(--navy);color:#fff}.rhg{display:grid;grid-template-columns:.9fr 1.1fr;gap:56px;align-items:center;width:100%}.rhero h1{font-size:clamp(40px,4.8vw,70px)}.rhero .lede{margin:20px 0 26px;opacity:.88;max-width:440px}
.sheet{background:#fff;color:var(--ink);border-radius:14px;overflow:hidden}.sh{display:flex;justify-content:space-between;padding:14px 22px;background:var(--red);color:#fff;font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:600}
.sheet li{list-style:none;display:grid;grid-template-columns:92px 1fr auto;gap:14px;padding:14px 22px;border-top:1px solid #e1e5f5;font-size:15px;align-items:center}.sheet ul li:first-child{border-top:0}.sheet li b{font-family:'Bricolage Grotesque';font-weight:800;color:var(--navy)}
.sheet li em{font-style:normal;font-size:11px;background:var(--sky);color:var(--navy);padding:3px 10px;border-radius:99px;font-weight:600}.sheet small{display:block;padding:12px 22px;font-size:11px;opacity:.6;border-top:1px solid #e1e5f5}
.regular{background:#fff}.rgg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:48px;align-items:start;width:100%}
.reg{list-style:none}.reg li{display:flex;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid #d7dcf0;font-size:15.5px}.reg li b{font-family:'Bricolage Grotesque';font-weight:800;color:var(--navy)}.reg li:last-child{border-bottom:1px solid #d7dcf0}
.rimg{border-radius:16px;overflow:hidden;height:min(52svh,440px)}.rimg img{width:100%;height:100%;object-fit:cover;display:block}
/* about + contact */
.body{font-size:17px;margin-bottom:16px;max-width:560px}.gal{display:grid;grid-template-columns:1fr 1fr;gap:12px}.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;display:block}
.chero{background:var(--sky)}.cg{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center;width:100%}.chero .kick{color:var(--red)}.chero h1{font-size:clamp(40px,4.8vw,70px);color:var(--navy)}.chero .lede{margin:18px 0 24px;max-width:460px;color:var(--ink)}
.cd{display:grid;grid-template-columns:76px 1fr;gap:12px;font-size:16px}.cd dt{font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.6;padding-top:4px}.cd a{font-weight:600;text-decoration:none;color:var(--navy)}
.form{background:#fff;border-radius:16px;padding:30px;display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 50px rgba(16,18,56,.12)}.form label{font-size:13px;font-weight:600;color:var(--navy);display:flex;flex-direction:column;gap:6px}.form input,.form textarea{font:inherit;padding:12px 14px;border:1px solid #c9cfe9;border-radius:8px}.form small{opacity:.6;font-size:12px}
footer{background:var(--ink);color:#fff;padding:20px 0;font-size:12px}footer .wrap{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;opacity:.85}
.uc{background:var(--sky);border-left:6px solid var(--red);border-radius:12px;padding:30px 34px;max-width:900px}.uct{display:block;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:600;color:var(--red);margin-bottom:10px}.uc p{font-family:'Bricolage Grotesque';font-weight:700;font-size:clamp(20px,2.2vw,28px);color:var(--navy);line-height:1.25}.uc small{display:block;margin-top:12px;font-size:12px}
.usecase{min-height:0;padding:56px 0}
.lotsec{background:var(--sky)}.lots{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.lot{background:#fff;border-radius:12px;overflow:hidden}.lot img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}.lot figcaption{padding:16px 18px 20px;display:flex;flex-direction:column;gap:6px;font-size:15px}.lot b{font-family:'Bricolage Grotesque';font-weight:800;color:var(--navy);font-size:22px}.lot a{color:var(--red);font-weight:600;text-decoration:none;margin-top:4px}
.form select{font:inherit;padding:12px 14px;border:1px solid #c9cfe9;border-radius:8px;background:#fff}
.faqpage{background:var(--sky)}.fgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:28px 48px}.fgrp h2{font-size:clamp(24px,2.4vw,34px);color:var(--navy);margin-bottom:14px}.fgrp .ticks a{text-decoration:none;font-weight:600;color:var(--navy)}.fgrp .ticks a:hover{color:var(--red)}
.faqpage .top h1{font-size:clamp(40px,4.6vw,66px);color:var(--navy)}
nav ul{gap:20px}.tel{background:var(--red)}
.stripe{position:absolute;top:0;bottom:0;left:0;width:62%;pointer-events:none;z-index:1}.stripe i{position:absolute;top:0;bottom:0;width:14px;background:var(--red);transform:skewX(-10deg);left:calc(62% - 78px)}
.phero h1,.rhero h1{font-size:clamp(44px,min(6vw,9.6vh),92px);max-width:9.5ch;color:#fff}.rhero h1{max-width:11ch}.phero h1 b,.rhero h1 b{position:relative;white-space:nowrap}.phero h1 b::after,.rhero h1 b::after{content:"";position:absolute;left:0;right:0;bottom:.04em;height:.1em;background:var(--red)}
.phero h1.md{font-size:clamp(40px,min(5.2vw,8.4vh),80px)}.phero h1.lg{font-size:clamp(34px,min(4vw,6.8vh),62px)}
.rhero{position:relative;overflow:hidden}.rhero .rhg{position:relative;z-index:2}

.mnav{display:none;position:relative}.mnav summary{list-style:none;cursor:pointer;font-weight:600;font-size:14px;padding:10px 14px;border:1px solid #c9cfe9;border-radius:99px;color:var(--navy)}.mnav summary::-webkit-details-marker{display:none}.mnav ul{position:absolute;right:0;top:48px;background:#fff;border:1px solid #dfe3f3;border-radius:12px;padding:8px;list-style:none;min-width:230px;box-shadow:0 16px 40px rgba(16,18,56,.18)}.mnav li a{display:block;padding:11px 14px;text-decoration:none;font-weight:500}
.calc .res{background:var(--sky);border-radius:12px;padding:16px 18px}.calc .res span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.6;display:block}.calc .res b{font-family:'Bricolage Grotesque';font-weight:800;font-size:38px;color:var(--navy)}.calc .res small{display:block;opacity:.7;font-size:12px;margin-top:4px}
.chk{flex-direction:row!important;align-items:center;gap:10px!important;font-weight:500!important}.chk input{width:auto}
.adm{background:var(--sky)}.adm .wrap{display:grid;grid-template-columns:1fr auto;gap:56px;align-items:center;width:100%}.adm-t h1{font-size:clamp(36px,4.2vw,60px);color:var(--navy);margin-bottom:14px}.adm-t p{max-width:440px}
.phone{width:380px;max-width:100%;background:#fff;border-radius:28px;box-shadow:0 24px 60px rgba(16,18,56,.25);border:8px solid var(--ink);padding:0 0 18px;overflow:hidden}.ph-h{background:var(--navy);color:#fff;padding:16px 18px;font-family:'Bricolage Grotesque';font-weight:800;font-size:20px;display:flex;justify-content:space-between;align-items:baseline}.ph-h small{font:400 11px Inter;opacity:.8}
.phone ul{list-style:none}.phone li{display:grid;grid-template-columns:70px 1fr auto 26px;gap:8px;padding:10px 14px;border-bottom:1px solid #e1e5f5;font-size:13px;align-items:center}.phone li b{color:var(--navy)}.phone li em{font-style:normal;font-size:10px;background:var(--sky);padding:2px 8px;border-radius:99px}.phone .x{border:0;background:none;font-size:20px;cursor:pointer;color:var(--red)}
.phone form{padding:14px;display:flex;flex-direction:column;gap:8px}.phone form h3{font-family:'Bricolage Grotesque';color:var(--navy)}.phone label{font-size:12px;font-weight:600;color:var(--navy);display:flex;flex-direction:column;gap:4px}.phone input[type=text],.phone input[type=date]{font:inherit;padding:9px 10px;border:1px solid #c9cfe9;border-radius:8px}.err{color:var(--red);font-size:12px;min-height:14px}.ph-f{padding:0 14px;font-size:11px;opacity:.75}

footer a{color:#fff}
@media(max-width:900px){.mnav{display:block}.adm .wrap{grid-template-columns:1fr}.lots{grid-template-columns:1fr}.fgrid{grid-template-columns:1fr}section{min-height:auto}.slab{inset:0;clip-path:none}nav{display:none}.phg,.dg,.fg,.rhg,.rgg,.cg{grid-template-columns:1fr}.cards{grid-template-columns:1fr 1fr}.top,.ctag{flex-direction:column;align-items:start}.pfig{height:56vw}.rimg{height:50vw}}
"""
with open(os.path.join(OUT, "site.css"), "w") as f: f.write(css)
print("wrote", len(os.listdir(OUT)), "files")
