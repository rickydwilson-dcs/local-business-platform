# exec'd from build_inner.py: needs page(), crumbs(), json, html escape
import html as _h
P=json.load(open('content/portfolio.json'))
PIMG='https://pub-a159d5c51e44442897e06986a53dda1d.r2.dev/prototypes/2026-11-08_tgk-prototype/assets/img/portfolio/'
e=lambda s:_h.escape(s,quote=True)
counts={c['slug']:sum(i['cat']==c['slug'] for i in P['items']) for c in P['categories']}
chips='<button type="button" class="pf-chip" data-f="all" aria-pressed="true">All <span>%d</span></button>'%len(P['items'])
chips+=''.join('<button type="button" class="pf-chip" data-f="%s" aria-pressed="false">%s <span>%d</span></button>'%(c['slug'],e(c['label']),counts[c['slug']]) for c in P['categories'])
if P['videos']: chips+='<button type="button" class="pf-chip" data-f="video" aria-pressed="false">Video <span>%d</span></button>'%len(P['videos'])
tiles=''.join('<li data-cat="%s"><a href="%sfull/%s.webp" data-cap="%s"><img src="%sthumb/%s.webp" alt="%s" width="%d" height="%d" loading="lazy"><span class="pf-cap">%s</span></a></li>'%(i['cat'],PIMG,i['id'],e(i['caption']),PIMG,i['id'],e(i['alt']),i['tw'],i['th'],e(i['caption'])) for i in P['items'])
# video slot: fill portfolio.json "videos": [{"title","src","poster","caption"}] and they appear under the Video filter
tiles+=''.join('<li data-cat="video"><a class="pf-video" href="%s" data-cap="%s"><img src="%s" alt="%s" loading="lazy"><span class="pf-play" aria-hidden="true"></span><span class="pf-cap">%s</span></a></li>'%(e(v['src']),e(v['caption']),e(v['poster']),e(v['title']),e(v['caption'])) for v in P['videos'])
b=crumbs('<a href="index.html">Home</a>','Our work')+'''
<section class="pf" aria-labelledby="pf-h">
<div class="pf-bar"><h1 id="pf-h" class="display">Our work</h1><div class="pf-chips" role="group" aria-label="Filter by type of work">'''+chips+'''</div></div>
<ul class="pf-grid" id="pf-grid">'''+tiles+'''</ul>
<dialog class="pf-lb" id="pf-lb" aria-label="Photo viewer"><button type="button" class="pf-x" data-act="close" aria-label="Close">&times;</button><button type="button" class="pf-n pf-n--p" data-act="prev" aria-label="Previous photo">&lsaquo;</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="pf-n pf-n--n" data-act="next" aria-label="Next photo">&rsaquo;</button></dialog>
</section>
<script>
(function(){var g=document.getElementById('pf-grid'),lb=document.getElementById('pf-lb'),im=lb.querySelector('img'),fc=lb.querySelector('figcaption'),cur=-1;
function vis(){return Array.prototype.filter.call(g.children,function(l){return !l.hidden})}
document.querySelectorAll('.pf-chip').forEach(function(c){c.addEventListener('click',function(){var f=c.dataset.f;document.querySelectorAll('.pf-chip').forEach(function(x){x.setAttribute('aria-pressed',x===c)});Array.prototype.forEach.call(g.children,function(l){l.hidden=!(f==='all'||l.dataset.cat===f)});g.scrollTop=0})});
function show(i){var v=vis();if(!v.length)return;cur=(i+v.length)%v.length;var a=v[cur].querySelector('a'),t=a.querySelector('img');im.src=a.href;im.alt=t.alt;fc.textContent=a.dataset.cap}
g.addEventListener('click',function(ev){var a=ev.target.closest('a');if(!a||a.classList.contains('pf-video'))return;ev.preventDefault();show(vis().indexOf(a.parentNode));lb.showModal()});
lb.addEventListener('click',function(ev){var t=ev.target,act=t.dataset&&t.dataset.act;if(act==='close'||t===lb)lb.close();else if(act==='prev')show(cur-1);else if(act==='next')show(cur+1)});
lb.addEventListener('keydown',function(ev){if(ev.key==='ArrowLeft')show(cur-1);else if(ev.key==='ArrowRight')show(cur+1)});
})();
</script>'''
page('portfolio.html','Our work','Photos of vehicle graphics, large format prints, stickers, print, signage and motorsport work by The Graphic Kings in East Sussex.',b)
