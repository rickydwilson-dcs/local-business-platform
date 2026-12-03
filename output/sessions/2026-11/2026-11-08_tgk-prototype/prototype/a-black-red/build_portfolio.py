"""Convert portfolio originals to WebP and write content/portfolio.json.
Run: python3 build_portfolio.py   (idempotent; skips images already converted)"""
import csv, json, os, subprocess
SRC='../../portfolio-source'; OUT='../assets/img/portfolio'
CATS=[('vehicles','Vehicles'),('large_format','Large format'),('stickers','Stickers'),('print','Print'),('signage','Signage'),('motorsport','Motorsport')]
# CyGyKZaoLCh: peer request. The rest show old Mad Graphics / MAD GROUP branding (rebrand ban).
DROP={'CyGyKZaoLCh','Cv4swaGo1_C','CwIPZOzooJw','CvsQrkOo7t3','CcskKdVjoXC','Cc3QudUosNB','B1t8vz2hdHe','B1eaCkGhUHh','CrngvbYIBTt','B2jsoT_BQ09','BJgI51Ag3_X','BGmuCGTp2Oz'}
norm=lambda c:c.lower().replace('i','l').replace('1','l')  # sheet glyphs I/l/1 are ambiguous
cap={}
for l in open('content/portfolio-captions.tsv'):
    c,t,a=l.rstrip('\n').split('\t'); cap[norm(c)]=(t,a)
rows=list(csv.reader(open(SRC+'/manifest.tsv'),delimiter='\t'))[1:]
items=[]
for cat,codes in rows:
    for code in codes.split():
        if code in DROP: continue
        t,a=cap[norm(code)]  # KeyError = missing caption, on purpose
        items.append({'id':code,'cat':cat,'caption':t,'alt':a})
import shutil
for d in ('full','thumb'): shutil.rmtree(OUT+'/'+d,ignore_errors=True)
os.makedirs(OUT+'/full',exist_ok=True); os.makedirs(OUT+'/thumb',exist_ok=True)
for it in items:
    s=f"{SRC}/originals/{it['id']}.jpg"
    for d,rs,q in (('full','1200x1200>','68'),('thumb','480x','60')):
        o=f"{OUT}/{d}/{it['id']}.webp"
        if not os.path.exists(o):
            subprocess.run(['magick',s,'-depth','8','-colorspace','sRGB','-resize',rs,'-strip','-quality',q,o],check=True)
    w,h=subprocess.check_output(['magick','identify','-format','%w %h',f"{OUT}/thumb/{it['id']}.webp"]).split()
    it['tw'],it['th']=int(w),int(h)
json.dump({'categories':[{'slug':a,'label':b} for a,b in CATS],'items':items,'videos':[]},open('content/portfolio.json','w'),indent=1)
print(len(items),'items',{c:sum(i['cat']==c for i in items) for c,_ in CATS})
