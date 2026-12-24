import re, json, pathlib
GK = pathlib.Path.home()/ "Sites/local-business-platform/docs-site/graphic-kings/f1e0f575/index.html"
src = GK.read_text()
head = src[:src.index("</head>")]
head = head.replace("<title>Graphic Kings claims check</title>", "<title>K.A. Exporters questions to answer</title>")
head += """<style>
.item .kind{display:inline-block;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:var(--grey);margin-bottom:.2rem}
.ask-box textarea{width:100%;min-height:5rem;font:inherit;background:var(--ink2);color:var(--paper);border:1px solid var(--line);border-radius:3px;padding:.6rem;resize:vertical}
.ask-box label{display:block;font-size:.85rem;color:var(--grey);margin-bottom:.25rem}
.bar .btns{display:flex;gap:.6rem;flex-wrap:wrap}
.copy.alt{background:transparent;border:2px solid var(--magenta);color:var(--paper)}
.ans button[aria-pressed="true"][data-v="right"]{background:var(--ok);border-color:var(--ok);color:#06150e}
.sample{font-size:.85rem;color:var(--grey)}
.part{margin:2.5rem 0 1rem;padding:1rem 1.2rem;border-left:4px solid var(--magenta);background:var(--ink2)}
.part h2{margin:0 0 .3rem}
.part p{margin:0;color:var(--grey)}
</style>
</head>"""
BODY = r'''
<body>
<div class="wrap">
<header>
  <p class="eyebrow">K.A. Exporters website prototype</p>
  <h1>Questions to answer before anything goes public</h1>
  <p class="lead">Thank you for the meeting. We have turned what we heard into questions, and updated the prototype to match. There are two parts. Part 1 has the questions we need answered before we build. Part 2 is facts and wording for the copy, and we will send those again with draft pages, so you can leave them for now.</p>
  <p class="lead">Our note explains where these come from: <a href="https://docs.digitalconsultingservices.co.uk/ka-exporters/cd5e8222/" target="_blank" rel="noopener">the update after our meeting</a>. The prototype is at <a href="https://ka-exporters-proto.vercel.app/" target="_blank" rel="noopener">ka-exporters-proto.vercel.app</a>. Where a question affects particular pages, there are links under it. Yellow labels on the prototype mark things that are not confirmed yet.</p>
  <ul class="how">
    <li><b>Right</b> means the statement is true as written.</li>
    <li><b>Change</b> means it needs different wording. Tell us what.</li>
    <li><b>Remove</b> means it is not true, or you would rather it was not said.</li>
    <li>Questions with a box only need your answer in the box. If you do not know, write "not sure".</li>
    <li>You can stop and come back: your answers are kept in this browser. When you are done, press <b>Copy my answers</b> at the bottom, or <b>Email my answers to us</b>, and send us the text.</li>
  </ul>
  <div class="left-out"><p><b>Nothing here is published yet.</b> We have left out prices, insurance statements, reviews, customer names and accreditations because we do not have them. If you want any of those on the site, the questions below are how we get them.</p></div>
</header>
<main id="main"></main>
<div class="out" id="out"><h2>Your answers</h2><p class="gnote">Select all, copy, and send this back to us.</p><textarea id="outta" readonly aria-label="Your answers as text"></textarea></div>
<footer><p>Your answers are kept in this browser until you copy them. Nothing is sent from this page: the email button opens your own email program with your answers ready to paste.</p></footer>
</div>
<div class="bar"><div class="in"><div class="count" id="count">0 <span>of 0 answered</span></div><div class="btns"><button class="copy alt" id="email" type="button">Email my answers to us</button><button class="copy" id="copy" type="button">Copy my answers</button></div></div></div>
<script>
const BASE='https://ka-exporters-proto.vercel.app/';
const REPLY_TO='__REPLY_TO__';
const P=(f,t)=>[t,f];
const C=(t,x,p)=>({k:'check',t,x,p:p||[]});
const A=(t,x,p)=>({k:'ask',t,x,p:p||[]});
const G0=[
{h:'The basics',n:'Facts that appear on the homepage, the About page and the Contact page.',items:[
 C('Established in 2006','"K.A. Exporters Ltd was established in 2006."',[P('about.html','About')]),
 A('How to describe the experience','The 2022 leaflet says the founders spent "over thirty years" in the antiques trade. Some Instagram posts say "38 years" and others "over 30 years". Which wording is right, and does it describe the company, the team or both?',[P('about.html','About')]),
 C('Phone numbers','07738 726774 comes first, then 07561 711366. Both are in use.',[P('contact.html','Contact')]),
 C('Address','Unit 1, Lapwing Business Park, Wartling Road, Pevensey, East Sussex BN24 5BW. Some of your photos show Unit 3 on the door. If both units are yours, tell us which one customers should come to.',[P('contact.html','Contact')]),
 A('Opening hours','What hours should the Contact page show? Include weekends and whether it is by appointment.',[P('contact.html','Contact')]),
 A('Where info@kaexporters.co.uk should deliver','Which mailbox should enquiries sent to info@kaexporters.co.uk end up in? It will forward to the address you already use.'),
 C('Where you have shipped','"We have shipped to Japan, Korea, America, Australia and India." If China, Europe or anywhere else belongs on the list, say so.',[P('about.html','About'),P('shipping.html','Shipping overseas')])
]},
{h:'Where the business is going',n:'The site should describe the business as it is becoming. These questions help us get the emphasis right.',items:[
 A('Your most valuable work','Which jobs are worth the most to you? Which would you rather not be asked about?'),
 A('How you would describe yourselves','Our draft sentence is: "Antiques and fine art, collected, crated and shipped by people from the antiques trade, with secure storage in our own warehouse." What would you change or take out?'),
 A('Who the site should speak to first','Who do you mostly work for: antique dealers, auction buyers, overseas clients, businesses, estates, private individuals? Which should the site speak to first?'),
A('The menu and pages','The prototype now has the pages we proposed. Look at the menu and click through. Is anything in the wrong place, missing or not wanted?',[P('services.html','List of all pages')])
]},
{h:'Storage',n:'This is where you want to grow, so we want the pages to be exact. We will draft them from your answers and you will check every line.',items:[
 C('How storage works','"Our storage is secure and inside the warehouse. It is not self-storage: there is no self-access, and our team puts items away and brings them out."',[P('storage.html','Storage')]),
 A('Containers','How many containers are in the warehouse and what sizes? What typically fits in each? Does each customer have a container to themselves?',[P('storage-containers.html','Container storage')]),
 A('Fixed spaces','How does a fixed space work? How is it allocated, what sizes are there, and what suits it better than a container?',[P('storage-fixed-space.html','Fixed-space storage')]),
 A('Security','What security is in place at the warehouse? Name only what is true: alarm, cameras, locks, who has keys and who can enter.',[P('storage.html','Storage')]),
 A('Insurance for stored goods','What cover do you have while goods are in storage? Do customers need their own cover? We will use your wording and will not state a limit unless you give it to us.'),
 A('Getting items out','How much notice do you need to bring an item out? What are the hours? Can a customer have one piece out and leave the rest?',[P('storage.html','Storage')]),
 A('Pricing and minimum periods','Do you want prices on the site, or "ask us for a quote"? Is there a minimum storage period?'),
 A('What you do not store','Is there anything you will not take, for example anything perishable or hazardous?'),
 A('Storage with shipping and clearances','Do customers store things before they are shipped abroad, or after a clearance? Would you like the site to say so?',[P('storage-with-shipping.html','Storage with shipping')]),
A('Records of what goes in','When something goes into storage, do you keep a list, photographs or condition notes?',[P('storage-antiques-fine-art.html','Storage for antiques')]),
A('Collection for storage','Do you collect items for storage? Is that included or charged separately?',[P('storage.html','Storage')])
]},
{h:'Shipping, packing and collections',n:'Each statement below is on a page of the prototype. Mark any that is wrong or that you do not offer.',items:[
 C('Auction collections','"We collect from auction houses across the UK every week, including for overseas buyers."',[P('service-auction-collections.html','Auction collections')]),
 C('Antique fairs','"We collect and deliver at antique fairs, including Ardingly, Kempton Park, Newark, Malvern and Battersea."',[P('runs.html','On the road')]),
 C('Container packing','"We pack 20ft and 40ft containers, including 40ft high cube, for shipping worldwide."',[P('service-container-packing.html','Container packing')]),
 A('Shipping lines and customs','Do you book the shipping line and handle customs paperwork, or does the customer arrange that? How should the page put it?',[P('service-container-packing.html','Container packing')]),
 A('Shipping to America and to Japan','Take us through a typical job, from the day a piece is bought to the day it arrives. Who does what, and roughly how long does it take? There is now a draft page for each country.',[P('shipping-usa.html','Shipping to the USA'),P('shipping-japan.html','Shipping to Japan')]),
 A('Export paperwork','Who deals with export licences or other paperwork for antiques, you or the customer? We will not say anything about the rules ourselves unless you give us the wording.'),
 C('Crating','"We build bespoke wooden crates for valuable, fragile and awkwardly shaped pieces, for transport and for storage."',[P('service-crating.html','Crating')]),
 C('Fine art packing','"We pack paintings, mirrors, clocks and other delicate pieces."',[P('service-fine-art-packing.html','Fine art packing')]),
 A('What you wrap with','What materials do you use for fine art and delicate pieces? We have not named any, and we would like to be accurate.',[P('service-fine-art-packing.html','Fine art packing')]),
 C('UK and Europe runs','"London most days, the Midlands and West Country every week, Scotland roughly monthly, Belgium and France roughly monthly."',[P('service-uk-europe-transport.html','UK and Europe transport'),P('runs.html','On the road')]),
 C('Palletised loads','"We box, wrap and palletise goods for freight." We have not seen this in your posts. Choose Remove if it is not a service.',[P('service-palletised-loads.html','Palletised loads')]),
A('Part-load shipping','Do you offer a part-load, where one customer\'s pieces share a container with others?',[P('shipping.html','Shipping overseas')]),
A('Crates for export','Are your crates treated or marked for export? If so, what standard should we name?',[P('how-we-pack.html','How we pack and crate')])
]},
{h:'House clearances and house moves',n:'You told us you are not a moving company, but you do clear houses and ship things from them. We need to get the wording right.',items:[
 A('How to handle house moves','Which of these should the site say? (A) Clearances only: no mention of moving house. (B) Clearances, plus collecting and shipping particular items from a home, such as furniture, antiques or a collection, but no full house move. (C) Something else. Please say which, and why.',[P('clearance.html','House clearance')]),
 A('What a clearance involves','What does a full clearance involve? A part clearance? What happens to the items: kept, sold, shipped, or disposed of?',[P('clearance.html','House clearance')]),
 A('Who asks for clearances','Who do clearance enquiries come from: families, solicitors, estate agents, councils, landlords? Would you like a page for solicitors and estate agents? We will not suggest you have a partnership with anyone unless you tell us you do.'),
 A('Work you would rather not be asked about','Is there a type of job you do not want, for example local house moves, man and van or office moves?')
]},
{h:'The antique furniture page',n:'We suggest starting with pieces you have already found and sold, with a way to enquire.',items:[
 A('Which pieces we can show','The furniture page uses nine photographs from your 2022 photo library as stand-ins. Are these pieces yours to show? Which others can we use, and do you have details such as period, dimensions and condition?',[P('antique-furniture.html','Antique furniture')]),
 A('Naming and prices','Are you happy to say where a piece went, or should buyers stay private? Do you want prices shown?'),
 A('Looking for something specific','Would you like a "tell us what you are looking for" option? Do you take requests to find a particular piece?',[P('antique-furniture.html','Antique furniture')]),
 A('Registering interest','Would you like buyers to be able to register their interest? We would need their consent to email them.'),
 A('If it grows into a gallery','If there is interest and it becomes a running gallery of what is available, how often does the stock change, and who would keep it up to date?'),
C('Who buys your pieces','"We have sourced and sold pieces mostly to auction houses and collectors overseas."',[P('antique-furniture.html','Antique furniture')])
]},
{h:'Examples of how people use you',n:'Each service page can show a few examples of how it gets used. They explain the options, so they do not have to be real jobs.',items:[
 A('Your ideas for examples','We have drafted one example each for antiques, shipping, storage, storage with shipping, and clearance. Change or reject any of them, and give us your own ideas. Real jobs are welcome.',[P('antiques.html','Antiques and fine art'),P('shipping.html','Shipping overseas'),P('storage.html','Storage'),P('storage-with-shipping.html','Storage with shipping'),P('clearance.html','House clearance')]),
 A('Real jobs we can name','Is there a real job we could describe? Could we name the customer? If not, may we describe them by type, for example "a corporate client"?')
]},
{h:'Where the vans are this week',n:'We now think a simple screen on your phone is better than reading Instagram. These questions decide how it should work.',items:[
 A('Who updates it and how often','We have built a sample of the screen you would use. Try it on your phone: nothing you type is saved. Who would update it, and how often?',[P('admin-vans.html','Sample van screen'),P('runs.html','Van runs')]),
 A('Towns and dates as text','Your June post was a map screenshot with lettered stops. A site cannot read towns from that reliably. Would you be happy to type the towns and dates for each run on the screen? It should take a minute or so.'),
 A('Adding a map link','You could also paste a Google Maps share link for the route, and we would show it as "See the route" next to the run. Would you like that? Is it fine for customers to see the full route?',[P('runs.html','Van runs'),P('admin-vans.html','Sample van screen')]),
 A('A Monday reminder','Would a reminder email each Monday help, or would you find it annoying?'),
 A('What each entry needs','For each run, we suggest the dates, where the van is going, which areas it covers, whether there is space for more, and a short note. Is anything missing?')
]},
{h:'A rough price guide',n:'A guide on the site that gives customers a range. It would be built from the way you work out your own prices.',items:[
 C('First item price','"The first item on a UK delivery costs about £80 to £100."',[P('prices.html','Price guide')]),
 C('Further items','"Each further item costs about £10 to £20, depending on its size."',[]),
 C('London charge','"A job into the London congestion area has £100 added, once per job."',[]),
 C('Wardrobes and large tables','"A wardrobe or large table is £200, because it needs a two-person lift."',[]),
 A('The £200 rule in detail','The sample price guide treats £200 as replacing the first-item price. Is that right, or is it added? Is it £200 for each large item, or once per job? What counts as "large"?',[P('prices.html','Price guide')]),
 A('London, in detail','Is the £100 only for the central or congestion area, or for all of London? Is it once per job even with several drops?'),
 A('Size bands','The sample price guide uses £10 for a small further item, £15 for medium and £20 for large. Are those right, and how would you describe each size?',[P('prices.html','Price guide')]),
 A('Distance','Does distance change the price, for example Kent against Scotland? If so, how?'),
 A('What this covers','Are these prices only for UK van deliveries? Where do Europe, crating and shared containers fit?'),
 A('How you work out a quote','Please explain how you price: a crate, a single box, a pallet, a share of a container, a UK delivery between two places. A call or rough notes are fine.'),
 A('What goes into a price','What do you take into account: distance, size, weight, destination, the type of item? Is there a minimum charge? What is extra, such as access, stairs, insurance or paperwork?'),
 A('What you are happy to show','Are you happy for a rough range, clearly marked as a guide and not a quote, to be public? Is there anything you would rather not show?'),
 C('Starting price','"UK delivery prices start from £70." This is from the 2022 leaflet and the current site.',[P('service-auction-collections.html','Auction collections')])
]},
{h:'Numbers and promises',n:'These are the claims customers hold you to, so we want your own figures and wording.',items:[
 A('How many vans','How many vans are on the road now? Some posts say four. We would like to show a number only if it is current.',[P('index.html','Homepage')]),
 C('London vans','"ULEZ-compliant vans for London deliveries inside the M25."',[P('service-uk-europe-transport.html','UK and Europe transport')]),
 C('Crews and equipment','"Two-man crews, with furniture covers, straps and packaging supplies on every van."',[P('service-uk-europe-transport.html','UK and Europe transport')]),
 A('Insurance for goods in transit','What cover do you have for goods in transit? If you would like it on the site, tell us the wording to use.'),
 A('Memberships and accreditations','Are you members of any trade bodies or accredited schemes you would like named?'),
 A('A line from the 2022 leaflet','The 2022 leaflet says: "We\'ve shipped everything from precious paintings to fine jewellery and we\'ve never failed to deliver." The current site left out the second half. Do you still stand behind it?'),
 A('The two auction platforms','The 2022 leaflet shows the saleroom and easyliveAuction as partners. Are they still current, and are you happy for them to be named?')
]},
{h:'Terms and company details',n:'These pages are needed on any site. We will not write legal terms for you.',items:[
 A('Your written terms','Do you have written terms and conditions today, such as terms of carriage, storage terms or a claims procedure? Please send them.',[P('terms.html','Terms outline')]),
 A('Company details for the privacy policy','What company name and registered address should appear on the privacy policy?',[P('privacy.html','Privacy outline')])
]},
{h:'Photographs and names',n:'The prototype uses your Instagram pictures and some from your 2022 photo library. We need your say on how they are used.',items:[
 A('Using your Instagram photos','Are you happy for us to use your Instagram photos on the website? Are there any we should leave out, such as customers\' homes, people\'s faces or number plates?',[P('index.html','Homepage')]),
 A('Original photographs','Do you have the original files, from the phone or camera? They are sharper than the copies on Instagram. How could you send them?'),
 A('Naming auction houses','Several auction houses appear in your photos and posts. Which are you happy to see named on the site, if any?'),
 A('A customer quote','Is there a customer who would be happy for us to quote them? We would need their name, what you moved for them and their permission.')
]},
{h:'Anything else',n:'Anything we have not asked about.',items:[
 A('Events and exhibitions','Your posts show work at Frieze, Stampex and the Business Design Centre. Should the site have a page for event and exhibition work? What should it say?'),
 A('Anything wrong or unwanted','Is there anything in the prototype or in our note that is wrong, or that you would rather the site did not say?'),
 A('Anything missing','Is there anything you would want on the site that is not there?')
]}
];
const R1=new Set(["The menu and pages", "Your most valuable work", "How you would describe yourselves", "Who the site should speak to first", "How to handle house moves", "How storage works", "Containers", "Fixed spaces", "Who updates it and how often", "Towns and dates as text", "Adding a map link", "A Monday reminder", "What each entry needs", "First item price", "Further items", "London charge", "Wardrobes and large tables", "The £200 rule in detail", "London, in detail", "Size bands", "Distance", "What this covers", "Which pieces we can show", "Naming and prices", "Phone numbers", "Where info@kaexporters.co.uk should deliver"]);
const part=r=>G0.map(g=>({h:g.h,n:g.n,items:g.items.filter(it=>R1.has(it.t)===r)})).filter(g=>g.items.length);
const G=[...part(true),...part(false)];
G[0].part={h:'Part 1: please answer these before we build',n:'26 questions. They decide what we build and how it works, so they are the ones we cannot guess. About 20 minutes.'};
G[part(true).length].part={h:'Part 2: for later, when we send you the draft pages',n:'These are facts and wording for the copy. We will write drafts first and ask you to check real text, so there is no need to answer these now. Anything you already know is welcome.'};
const KEY='kae-questions-v4';
const V3=["Phone numbers", "Where info@kaexporters.co.uk should deliver", "Your most valuable work", "How you would describe yourselves", "Who the site should speak to first", "How storage works", "Containers", "Fixed spaces", "How to handle house moves", "Which pieces we can show", "Naming and prices", "Who updates it and how often", "Towns and dates as text", "Adding a map link", "A Monday reminder", "What each entry needs", "First item price", "Further items", "London charge", "Wardrobes and large tables", "The £200 rule in detail", "London, in detail", "Size bands", "Distance", "What this covers", "Established in 2006", "How to describe the experience", "Address", "Opening hours", "Where you have shipped", "Security", "Insurance for stored goods", "Getting items out", "Pricing and minimum periods", "What you do not store", "Storage with shipping and clearances", "Auction collections", "Antique fairs", "Container packing", "Shipping lines and customs", "Shipping to America and to Japan", "Export paperwork", "Crating", "Fine art packing", "What you wrap with", "UK and Europe runs", "Palletised loads", "What a clearance involves", "Who asks for clearances", "Work you would rather not be asked about", "Looking for something specific", "Registering interest", "If it grows into a gallery", "Your ideas for examples", "Real jobs we can name", "How you work out a quote", "What goes into a price", "What you are happy to show", "Starting price", "How many vans", "London vans", "Crews and equipment", "Insurance for goods in transit", "Memberships and accreditations", "A line from the 2022 leaflet", "The two auction platforms", "Your written terms", "Company details for the privacy policy", "Using your Instagram photos", "Original photographs", "Naming auction houses", "A customer quote", "Events and exhibitions", "Anything wrong or unwanted", "Anything missing"];
let st={};
try{const raw=localStorage.getItem(KEY);if(raw){st=JSON.parse(raw)}else{const v3=JSON.parse(localStorage.getItem('kae-questions-v3')||'{}');for(const k in v3){if(V3[k-1])st[V3[k-1]]=v3[k]}}}catch(e){st={}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let n=0,flat=[];
const main=document.getElementById('main');
main.innerHTML=G.map(g=>(g.part?'<div class="part"><h2>'+esc(g.part.h)+'</h2><p>'+esc(g.part.n)+'</p></div>':'')+'<section class="group"><h2>'+esc(g.h)+'</h2><p class="gnote">'+esc(g.n)+'</p>'+g.items.map(it=>{
  n++;it.id=n;flat.push(it);
  const pages=it.p.length?'<ul class="pages">'+it.p.map(p=>'<li><a href="'+BASE+p[0]+'" target="_blank" rel="noopener">'+esc(p[1])+'</a></li>').join('')+'</ul>':'';
  const controls=it.k==='check'
   ?'<div class="ans" role="group" aria-label="Answer for question '+n+'"><button type="button" data-v="right" aria-pressed="false">Right</button><button type="button" data-v="change" aria-pressed="false">Change</button><button type="button" data-v="remove" aria-pressed="false">Remove</button></div><div class="note"><label for="t'+n+'">What should it say instead?</label><textarea id="t'+n+'"></textarea></div>'
   :'<div class="ask-box"><label for="t'+n+'">Your answer</label><textarea id="t'+n+'"></textarea></div>';
  return '<div class="item" id="q'+n+'" data-k="'+it.k+'"><div class="top"><div class="n">'+n+'</div><div class="body"><h3>'+esc(it.t)+'</h3><p>'+esc(it.x)+'</p>'+pages+controls+'</div></div></div>';
}).join('')+'</section>').join('');
function answered(it){const a=st[it.t]||{};return it.k==='check'?!!a.v:!!(a.t&&a.t.trim())}
function paint(){
  let done=0;
  flat.forEach(it=>{
    const el=document.getElementById('q'+it.id),a=st[it.t]||{};
    if(it.k==='check'){
      el.querySelectorAll('.ans button').forEach(b=>b.setAttribute('aria-pressed',String(a.v===b.dataset.v)));
      el.querySelector('.note').classList.toggle('on',a.v==='change'||a.v==='remove'||!!a.t);
    }
    const ta=el.querySelector('textarea'); if(document.activeElement!==ta) ta.value=a.t||'';
    if(answered(it)) done++;
  });
  document.getElementById('count').innerHTML=done+' <span>of '+flat.length+' answered</span>';
}
main.addEventListener('click',e=>{
  const b=e.target.closest('.ans button'); if(!b) return;
  const id=flat[+b.closest('.item').id.slice(1)-1].t; st[id]=Object.assign({},st[id],{v:b.dataset.v}); save(); paint();
});
main.addEventListener('input',e=>{
  if(e.target.tagName!=='TEXTAREA') return;
  const it=e.target.closest('.item'),id=flat[+it.id.slice(1)-1].t; st[id]=Object.assign({},st[id],{t:e.target.value}); save();
  document.getElementById('count').innerHTML=flat.filter(answered).length+' <span>of '+flat.length+' answered</span>';
  if(it.dataset.k==='check') it.querySelector('.note').classList.add('on');
});
function summary(){
  const lab={right:'Right',change:'Change',remove:'Remove'};
  let out='K.A. Exporters: answers to the prototype questions\n\n';
  G.forEach(g=>{if(g.part)out+='=== '+g.part.h.toUpperCase()+' ===\n\n';out+=g.h.toUpperCase()+'\n';g.items.forEach(it=>{const a=st[it.t]||{};
    if(it.k==='check') out+=it.id+'. '+it.t+': '+(a.v?lab[a.v]:'No answer')+(a.t?'\n   '+a.t.replace(/\n/g,'\n   '):'')+'\n';
    else out+=it.id+'. '+it.t+': '+((a.t&&a.t.trim())?'\n   '+a.t.trim().replace(/\n/g,'\n   '):'No answer')+'\n';});out+='\n';});
  return out;
}
function copyText(txt,done){
  const box=document.getElementById('out'),ta=document.getElementById('outta');
  ta.value=txt;box.classList.add('on');
  const fallback=()=>{ta.focus();ta.select();box.scrollIntoView({behavior:'smooth'})};
  try{navigator.clipboard.writeText(txt).then(done,fallback)}catch(e){fallback()}
}
const copyBtn=document.getElementById('copy');
copyBtn.addEventListener('click',()=>copyText(summary(),()=>{copyBtn.textContent='Copied';setTimeout(()=>copyBtn.textContent='Copy my answers',1800)}));
document.getElementById('email').addEventListener('click',()=>{
  const txt=summary();
  copyText(txt,()=>{});
  const body='Hello,\n\nMy answers are below.\n\n'+txt;
  const url='mailto:'+REPLY_TO+'?subject='+encodeURIComponent('K.A. Exporters: my answers')+'&body='+encodeURIComponent(body.length>1800?'Hello,\n\nMy answers are on my clipboard. I will paste them here.\n\n':body);
  location.href=url;
});
paint();
</script>
</body>
</html>
'''
(pathlib.Path(__file__).parent/"questions.template.html").write_text(head+BODY)
