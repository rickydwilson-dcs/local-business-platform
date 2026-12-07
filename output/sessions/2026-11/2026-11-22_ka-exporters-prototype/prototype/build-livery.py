#!/usr/bin/env python3
"""Generate the Livery inner pages (services hub, 8 service pages, runs, about, contact) + site.css.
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
 dict(slug="storage", title="Storage", img="ig/storage-bay.jpg", ill=False,
  lead="Clean, dry, secure warehouse storage at our depot in Pevensey, for household items, furniture and antiques, for as long as you need.",
  short="Clean, dry warehouse storage in Pevensey.",
  bullets=["Secure, clean and dry warehouse",
           "CCTV-monitored facility",
           "Household items, furniture, antiques and garden furniture",
           "We can collect, pack and store, then deliver back when you're ready",
           "Open to the trade and the public"],
  steps=[("Tell us what needs storing","How much, and for how long."),
         ("We collect and store it","Packed and loaded into our vans, then into the warehouse."),
         ("Delivered back when you're ready","To the same or a new address.")],
  faqs=[("How is storage priced?","Ask for a quote. Pricing depends on how much you store and for how long.", True),
        ("Is it suitable for antiques?","Yes: clean, dry and secure storage for antiques and furniture.", False),
        ("Can I visit my items?","To be confirmed with the client.", True)]),
 dict(slug="removals-clearances", title="Removals & clearances", img="ig/blanket-wrapped.jpg", ill=False,
  lead="House removals and clearances, local and nationwide, handled with the care we give antiques.",
  short="Full or part house clearances and removals.",
  bullets=["Full and part house clearances",
           "Local and nationwide removals",
           "Business relocations",
           "Full pack and unpack service",
           "Careful handling of antiques and valuable items",
           "Secure warehouse storage if you need it"],
  steps=[("Tell us about the move","What, from where, to where."),
         ("We pack and load","Furniture wrapped and secured."),
         ("Delivered and set in place","Stairs are never a problem.")],
  faqs=[("Do you do long-distance moves?","Yes, anywhere in the UK.", False),
        ("Can you clear a whole house?","Yes, full or part clearances.", False),
        ("Do you offer a free quote?","Call us for a quote.", False)]),
]

HEAD = """<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{title} — K.A. Exporters</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css"></head><body>
<header><div class="wrap bar"><a href="index.html"><img src="../assets/logo/kae-logo.svg" alt="K.A. Exporters"></a>
<nav><ul><li><a href="services.html">Services</a></li><li><a href="runs.html">On the road</a></li><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li></ul></nav>
<a class="tel" href="tel:+447738726774">{p1}</a></div></header>
""".replace("{p1}", PHONE1)

FOOT = """<footer><div class="wrap"><span>© K.A. Exporters Ltd. Prototype for review, not live. "Illustrative" images are AI-generated.</span><span>Website by Digital Consulting Services Limited</span></div></footer></body></html>"""

def head(title): return HEAD.replace("{title}", html.escape(title))

def write(name, body):
    with open(os.path.join(OUT, name), "w") as f: f.write(body)

def cta():
    return f"""<section class="cta"><div class="wrap ctag"><div><h2 class="h">Ask for a quote</h2><p>Call, message or email. Tell us what it is and where it's going.</p></div>
<div class="ctab"><a class="btn r" href="tel:+447738726774">Call {PHONE1}</a><a class="btn w" href="contact.html">Contact page</a></div></div></section>"""

def page_hero(kicker, h1, lead, img, ill=False):
    tag = '<span class="il">Illustrative</span>' if ill else ""
    return f"""<section class="phero"><div class="slab"></div><div class="wrap phg"><div><p class="kick">{kicker}</p><h1 class="h">{h1}</h1><p class="lede">{lead}</p></div>
<figure class="pfig"><img src="{IMG}{img}" alt="">{tag}</figure></div></section>"""

# ---------- services hub ----------
cards = ""
for s in SERVICES:
    tag = '<span class="il">Illustrative</span>' if s["ill"] else ""
    pend = f' {todo("confirm")}' if s.get("pending") else ""
    cards += f'<a class="card" href="service-{s["slug"]}.html">{tag}<img src="{IMG}{s["img"]}" alt=""><div><h3>{s["title"]}</h3><p>{s["short"]}{pend}</p></div></a>'
hub = head("Services") + f"""<section class="hub"><div class="wrap"><div class="top"><h1 class="h">What we do</h1><p>Eight services, one team, one depot in Pevensey. {todo("Service list to be confirmed with the client")}</p></div><div class="cards">{cards}</div></div></section>""" + cta() + FOOT
write("services.html", hub)

# ---------- service pages ----------
for i, s in enumerate(SERVICES):
    banner = f'<div class="banner">{todo("Client must confirm this is a service they offer before this page goes anywhere")}</div>' if s.get("pending") else ""
    bl = "".join(f"<li>{b}</li>" for b in s["bullets"])
    steps = "".join(f'<li><b>{n}</b><span>{a}</span><em>{b}</em></li>' for n, (a, b) in enumerate(s["steps"], 1))
    faqs = "".join(f'<details><summary>{q}</summary><p>{a}{" "+todo("confirm") if c else ""}</p></details>' for q, a, c in s["faqs"])
    others = [x for x in SERVICES if x is not s][:3]
    rel = "".join(f'<a href="service-{x["slug"]}.html">{x["title"]}</a>' for x in others)
    body = head(s["title"]) + page_hero(f'<a href="services.html">Services</a> / {s["title"]}', s["title"], s["lead"], s["img"], s["ill"]) + f"""
{banner}
<section class="detail"><div class="wrap dg"><div><h2 class="h">What's included</h2><ul class="ticks">{bl}</ul>
<p class="fine">{todo("Generic process steps and FAQ answers are drafts for the client to verify")}</p></div>
<div><h2 class="h">How it works</h2><ol class="steps">{steps}</ol></div></div></section>
<section class="faq"><div class="wrap fg"><div><h2 class="h">Questions</h2><div class="rel"><span>Also see</span>{rel}</div></div><div>{faqs}</div></div></section>
""" + cta() + FOOT
    write(f"service-{s['slug']}.html", body)

# ---------- runs ----------
regular = [("London","Most days of the week, inside the M25"),("Midlands","Every week"),("West Country","Every week"),("Scotland","Roughly monthly"),("Belgium & France","Roughly monthly")]
reg = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in regular)
fairs = ["Ardingly Antiques &amp; Collectors Fair","Kempton Park Antiques Fair","Newark International Antiques Fair","Malvern Antiques Fair","Battersea Decorative Fair"]
fl = "".join(f"<li>{x}</li>" for x in fairs)
runs = head("On the road") + f"""
<section class="rhero"><div class="wrap rhg"><div><p class="kick">On the road</p><h1 class="h">Where our vans are this week</h1><p class="lede">We announce our routes in advance, often with space on the way back. If it's on our route, we can collect it. {todo("Build: fed daily from Instagram, hidden when stale")}</p><a class="btn r" href="contact.html">Ask about a route</a></div>
<div class="sheet"><div class="sh"><span>This week</span><span>Sample data</span></div><ul>
<li><b>Mon–Tue</b><span>Liverpool, Leeds, Peterborough, Nottingham</span><em>UK run</em></li>
<li><b>Wed</b><span>Edinburgh auction, back via the A1</span><em>Space available</em></li>
<li><b>Thu</b><span>Ardingly Antiques &amp; Collectors Fair</span><em>Fair</em></li>
<li><b>Fri</b><span>London, inside the M25</span><em>London</em></li>
<li><b>Monthly</b><span>Belgium and France</span><em>Europe</em></li></ul>
<small>Illustrative: adapted from real @kaexporters Instagram posts. Not a live schedule.</small></div></div></section>
<section class="regular"><div class="wrap rgg"><div><h2 class="h">Our regular runs</h2><ul class="reg">{reg}</ul><p class="fine">{todo("Frequencies come from Instagram posts: client to confirm")}</p></div>
<div><h2 class="h">Fairs we cover</h2><ul class="ticks">{fl}</ul><p class="fine">We collect and deliver for fair buyers, and wrap and pack their purchases.</p></div>
<figure class="rimg"><img src="{IMG}ig/vans-road.jpg" alt="K.A. Exporters vans on the road"></figure></div></section>
""" + cta() + FOOT
write("runs.html", runs)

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
@media(max-width:900px){section{min-height:auto}.slab{inset:0;clip-path:none}nav{display:none}.phg,.dg,.fg,.rhg,.rgg,.cg{grid-template-columns:1fr}.cards{grid-template-columns:1fr 1fr}.top,.ctag{flex-direction:column;align-items:start}.pfig{height:56vw}.rimg{height:50vw}}
"""
with open(os.path.join(OUT, "site.css"), "w") as f: f.write(css)
print("wrote", len(os.listdir(OUT)), "files")
