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
</style>
</head>"""
BODY = r'''
<body>
<div class="wrap">
<header>
  <p class="eyebrow">K.A. Exporters website prototype</p>
  <h1>Questions to answer before anything goes public</h1>
  <p class="lead">The prototype is built from your Instagram, your 2022 leaflet and the current site. Only you know what is true today, so we have turned everything we were unsure about into questions. Some are statements to check. Others are open questions that need your words.</p>
  <p class="lead">See the prototype at <a href="https://ka-exporters-proto.vercel.app/" target="_blank" rel="noopener">ka-exporters-proto.vercel.app</a>. Where a question affects particular pages, there are links under it.</p>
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
const G=[
{h:'The basics',n:'The facts that appear on the homepage, the About page and the Contact page.',items:[
 C('Established in 2006','"K.A. Exporters Ltd was established in 2006."',[P('about.html','About')]),
 A('How to describe the experience','The 2022 leaflet says the founders spent "over thirty years" in the antiques trade. Some Instagram posts say "38 years" and others "over 30 years". Which wording is right, and does it describe the company, the team or both?',[P('about.html','About')]),
 C('Phone numbers','07738 726774 comes first, then 07561 711366. Both are in use.',[P('contact.html','Contact')]),
 C('Address','Unit 1, Lapwing Business Park, Wartling Road, Pevensey, East Sussex BN24 5BW. Some of your photos show Unit 3 on the door. If both units are yours, tell us which one customers should come to.',[P('contact.html','Contact')]),
 A('Opening hours','What hours should the Contact page show? Include weekends and whether it is by appointment.',[P('contact.html','Contact')]),
 A('Where info@kaexporters.co.uk should deliver','Which mailbox should enquiries sent to info@kaexporters.co.uk end up in? It will forward to the address you already use.'),
 C('Where you have shipped','"We have shipped to Japan, Korea, America, Australia and India." If China, Europe or anywhere else belongs on the list, say so.',[P('about.html','About')])
]},
{h:'The services',n:'Each statement below is on a service page. Mark any that is wrong or that you do not offer.',items:[
 C('Auction collections','"We collect from auction houses across the UK every week, including for overseas buyers."',[P('service-auction-collections.html','Auction collections')]),
 C('UK and Europe runs','"London most days, the Midlands and West Country every week, Scotland roughly monthly, Belgium and France roughly monthly."',[P('service-uk-europe-transport.html','UK and Europe transport'),P('runs.html','On the road')]),
 C('Antique fairs','"We collect and deliver at antique fairs, including Ardingly, Kempton Park, Newark, Malvern and Battersea."',[P('runs.html','On the road')]),
 C('Container packing','"We pack 20ft and 40ft containers, including 40ft high cube, for shipping worldwide."',[P('service-container-packing.html','Container packing')]),
 A('Shipping lines and customs','Do you book the shipping line and handle customs paperwork, or does the customer arrange that? How should the page put it?',[P('service-container-packing.html','Container packing')]),
 C('Crating','"We build bespoke wooden crates for valuable, fragile and awkwardly shaped pieces, for transport and for storage."',[P('service-crating.html','Crating')]),
 C('Fine art packing','"We pack paintings, mirrors, clocks and other delicate pieces."',[P('service-fine-art-packing.html','Fine art packing')]),
 A('What you wrap with','What materials do you use for fine art and delicate pieces? We have not named any, and we would like to be accurate.',[P('service-fine-art-packing.html','Fine art packing')]),
 C('Palletised loads','"We box, wrap and palletise goods for freight." We have not seen this in your posts. Choose Remove if it is not a service.',[P('service-palletised-loads.html','Palletised loads')]),
 C('Storage','"Clean, dry, secure, CCTV-monitored warehouse storage in Pevensey, open to the trade and the public."',[P('service-storage.html','Storage')]),
 A('Storage terms and pricing','Is storage still offered? How is it priced, and can customers visit their items? An older post gave a weekly price for a storage container. We have not used it.',[P('service-storage.html','Storage')]),
 C('Removals and clearances','"Full and part house clearances, local and nationwide removals, business relocations, and a full pack and unpack service."',[P('service-removals-clearances.html','Removals and clearances')]),
 A('Events and exhibitions','Your posts show work at Frieze, Stampex and the Business Design Centre. Should the site have a page for event and exhibition work? What should it say?')
]},
{h:'Numbers and promises',n:'These are the claims customers hold you to, so we want your own figures and wording.',items:[
 A('How many vans','How many vans are on the road now? Some posts say four. We would like to show a number only if it is current.',[P('index.html','Homepage')]),
 C('Starting price','"UK delivery prices start from £70." This is from the 2022 leaflet and the current site.',[P('service-auction-collections.html','Auction collections')]),
 C('London vans','"ULEZ-compliant vans for London deliveries inside the M25."',[P('service-uk-europe-transport.html','UK and Europe transport')]),
 C('Crews and equipment','"Two-man crews, with furniture covers, straps and packaging supplies on every van."',[P('service-uk-europe-transport.html','UK and Europe transport')]),
 A('Insurance','What cover do you have for goods in transit and in storage? If you would like it on the site, tell us the wording to use.'),
 A('Memberships and accreditations','Are you members of any trade bodies or accredited schemes you would like named?'),
 A('Who your customers are','Who do you mostly work for: antique dealers, auction buyers, overseas clients, private individuals? Which should the site speak to first?')
]},
{h:'Photographs and names',n:'The prototype uses your Instagram pictures. We need your say on how they are used.',items:[
 A('Using your Instagram photos','Are you happy for us to use your Instagram photos on the website? Are there any we should leave out, such as customers\' homes, people\'s faces or number plates?'),
 A('Original photographs','Do you have the original files, from the phone or camera? They are sharper than the copies on Instagram. How could you send them?'),
 A('Naming auction houses','Several auction houses appear in your photos and posts. Which are you happy to see named on the site, if any?'),
 A('A customer quote','Is there a customer who would be happy for us to quote them? We would need their name, what you moved for them and their permission.')
]},
{h:'Where the vans are this week',n:'The On the road page can update itself from your Instagram. These questions decide whether that is worth building.',items:[
 A('How often you post routes','Do you still post where the vans are heading? How often, and who does it?',[P('runs.html','On the road')]),
 C('Showing your posts on the website','"The website may show your route posts automatically, with your wording and pictures, and hide that section if nothing has been posted for a few weeks."',[P('runs.html','On the road')]),
 A('Your Instagram account type','Do you know whether the account is set up as a Business or Creator account? You can see it under Settings, Account type and tools. If you are not sure, say so.')
]},
{h:'Anything else',n:'Anything we have not asked about.',items:[
 A('Anything wrong or unwanted','Is there anything in the prototype that is wrong, or that you would rather the site did not say?'),
 A('Anything missing','Is there anything you would want on the site that is not there?')
]}
];
const KEY='kae-questions-v1';
let st={};
try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){st={}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let n=0,flat=[];
const main=document.getElementById('main');
main.innerHTML=G.map(g=>'<section class="group"><h2>'+esc(g.h)+'</h2><p class="gnote">'+esc(g.n)+'</p>'+g.items.map(it=>{
  n++;it.id=n;flat.push(it);
  const pages=it.p.length?'<ul class="pages">'+it.p.map(p=>'<li><a href="'+BASE+p[0]+'" target="_blank" rel="noopener">'+esc(p[1])+'</a></li>').join('')+'</ul>':'';
  const controls=it.k==='check'
   ?'<div class="ans" role="group" aria-label="Answer for question '+n+'"><button type="button" data-v="right" aria-pressed="false">Right</button><button type="button" data-v="change" aria-pressed="false">Change</button><button type="button" data-v="remove" aria-pressed="false">Remove</button></div><div class="note"><label for="t'+n+'">What should it say instead?</label><textarea id="t'+n+'"></textarea></div>'
   :'<div class="ask-box"><label for="t'+n+'">Your answer</label><textarea id="t'+n+'"></textarea></div>';
  return '<div class="item" id="q'+n+'" data-k="'+it.k+'"><div class="top"><div class="n">'+n+'</div><div class="body"><h3>'+esc(it.t)+'</h3><p>'+esc(it.x)+'</p>'+pages+controls+'</div></div></div>';
}).join('')+'</section>').join('');
function answered(it){const a=st[it.id]||{};return it.k==='check'?!!a.v:!!(a.t&&a.t.trim())}
function paint(){
  let done=0;
  flat.forEach(it=>{
    const el=document.getElementById('q'+it.id),a=st[it.id]||{};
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
  const id=+b.closest('.item').id.slice(1); st[id]=Object.assign({},st[id],{v:b.dataset.v}); save(); paint();
});
main.addEventListener('input',e=>{
  if(e.target.tagName!=='TEXTAREA') return;
  const it=e.target.closest('.item'),id=+it.id.slice(1); st[id]=Object.assign({},st[id],{t:e.target.value}); save();
  document.getElementById('count').innerHTML=flat.filter(answered).length+' <span>of '+flat.length+' answered</span>';
  if(it.dataset.k==='check') it.querySelector('.note').classList.add('on');
});
function summary(){
  const lab={right:'Right',change:'Change',remove:'Remove'};
  let out='K.A. Exporters: answers to the prototype questions\n\n';
  G.forEach(g=>{out+=g.h.toUpperCase()+'\n';g.items.forEach(it=>{const a=st[it.id]||{};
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
