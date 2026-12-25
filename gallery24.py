"""Build and locally test the offline art viewer for The Borrowed Hour.

Place Higgsfield originals in ../originals24 using either their source names
or their numbered names from the distribution. The runtime JPGs are in Git.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
from hashlib import sha256
import json, tempfile, os, sys
from PIL import Image

base=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/Higgsfield_V24.zip')
art=json.loads((base/'artwork24.json').read_text())
people=json.loads((base/'people24.json').read_text())
watch=[row.split('|') for row in (base/'watch24.txt').read_text().splitlines() if row.strip()]
calls=[row.split('|') for row in (base/'calls24.txt').read_text().splitlines() if row.strip()]
assert len(people)==len(calls)==12 and len(watch)==18
assert [a['index'] for a in art]==list(range(48))
assert len(set(a['job_id'] for a in art))==48

def titles(i):
    if i<12:
        k=i//2
        return k,'Witnesses',people[i]['name'],people[i]['role']
    if i<18:
        k=i-12
        return k,'Views',watch[k*3][1],watch[k*3][2]+'  ·  '+watch[k*3][3]
    if i<24:
        k=i-18
        labels=['The auction floor','The elevated train','A hospital lift','The loading yard','Breakfast service','The cargo bay']
        return k,'Case files',watch[k*3][0],labels[k]
    if i<36:return (i-24)//2,'Contacts',*people[i-24]['crew']
    j=i-36
    return j//2,'Postcards',calls[j][0],people[j]['crew'][0]+'  ·  '+calls[j][1]

def sources():
    files={'artwork24.json':base/'artwork24.json'}
    rows=[]
    for i,a in enumerate(art):
        k,kind,title,role=titles(i)
        row=dict(index=i,title=title,role=role,kind=kind,station=watch[k*3][1],stop=k,vehicle=watch[k*3][2],source_name=a['file_name'],
                 job=a['job_id'],model=a['model'],prompt=a['prompt'])
        for label,folder,ext,fmt in [('original','originals24','png','PNG'),('game','visuals24','jpg','JPEG')]:
            name=f'{folder}/{i}.{ext}'
            path=base/name if label=='game' else base.parent/folder/a['file_name']
            if label=='original' and not path.exists():path=base.parent/name
            with Image.open(path) as pic:
                assert pic.format==fmt and ((pic.height>pic.width)==(i<12 or 24<=i<36))
                dim=pic.size
                if label=='original':assert max(dim)>=2048
                pic.verify()
            files[name]=path
            row[label]=dict(path=name,width=dim[0],height=dim[1],sha256=sha256(path.read_bytes()).hexdigest(),size=path.stat().st_size)
        rows.append(row)
    return rows,files

PAGE=r"""<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Borrowed Hour — South Port art collection</title>
<style>
:root{color-scheme:dark;--bg:#0b1115;--w:#edeae0;--blue:#90cdc7;--o:#ffb47c;--gray:#a0afb5;--rule:#344049;--mono:ui-monospace,Menlo,Consolas,monospace;--serif:Georgia,Cambria,serif;--pad:clamp(18px,5vw,82px)}
*{box-sizing:border-box}
body,h1,h2,p,figure,dialog{margin:0}
body{font:15px/1.5 Arial,sans-serif;background:var(--bg);color:var(--w)}
button,input,a,select{font:inherit;color:inherit;background:none;border:none;padding:0;text-decoration:none}
button,a,select{cursor:pointer}
button:hover,a:hover{color:var(--o)}
:focus-visible{outline:2px solid var(--o);outline-offset:4px}
[hidden]{display:none!important}
small,header,nav,footer,.label,.number,summary,.ops,.position,.spec{font:500 12px/1.4 var(--mono);letter-spacing:.09em;text-transform:uppercase}
header,nav,footer,.heading,.hero,.ops,.detailhead,.detailfoot,figcaption{display:flex;justify-content:space-between;align-items:center;gap:16px}
header,footer,nav,main{max-width:1920px;margin:auto;padding-inline:var(--pad)}
header{height:65px;letter-spacing:.16em}
header b{display:flex;gap:15px;align-items:center}
header i{display:inline-block;width:31px;height:16px;transform:skewX(-28deg);border-top:3px solid var(--o);border-bottom:3px solid var(--o);position:relative}
header i:after{content:'';position:absolute;left:5px;right:-5px;top:3.5px;background:var(--o);height:3px}
header a,small,.label{color:var(--blue)}
.hero{position:relative;overflow:hidden;margin:auto;max-width:1920px;min-height:clamp(280px,28vw,454px);padding:clamp(38px,4vw,84px) var(--pad);isolation:isolate;background:#111b22;align-items:end}
.hero:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0a141bf7,#0b141bab 39%,transparent 79%),linear-gradient(0deg,#070e1599,transparent 50%);z-index:-1}
.hero img{position:absolute;right:0;top:0;width:84%;height:100%;object-fit:cover;object-position:57% 50%;z-index:-2}
.hero small{color:var(--o)}
h1{font:400 clamp(52px,7.1vw,132px)/1.07 var(--serif);letter-spacing:-.064em;margin:14px 0 19px -.03em}
h1 em{font-weight:400}
p{max-width:540px;font:clamp(17px,1.52vw,26px)/1.36 var(--serif);color:#e3e4dd;text-wrap:balance}
.hero button{background:#081016b8;padding:10px 13px;white-space:nowrap;color:#ffe7ce;border:1px solid #f0dcc94a}
.hero button:hover{border-color:var(--o)}
nav{min-height:72px;border-bottom:1px solid var(--rule);position:sticky;top:0;z-index:4;background:#0b1115f7;flex-wrap:wrap;padding-block:14px;gap:10px}
#categories{display:flex;gap:clamp(13px,1.5vw,34px);overflow-x:auto}
nav button{padding:6px 0;white-space:nowrap;border-bottom:2px solid transparent;text-transform:inherit;color:#c0cbd0;letter-spacing:.08em}
nav button[aria-pressed=true]{border-bottom-color:var(--o);color:var(--o)}
#station{background:var(--bg);padding:8px 2px;color:var(--w)}
#find{border:1px solid #47545e;border-radius:0;width:clamp(154px,13vw,264px);padding:9px 11px;color:var(--w);font:14px Arial}
.options{display:flex;gap:18px;align-items:center}
#count{color:var(--gray);font-variant-numeric:tabular-nums}
section{padding:39px 0 53px;border-bottom:1px solid var(--rule)}
.heading{justify-content:start;margin-bottom:21px}
.number{display:grid;place-items:center;border:1px solid #756054;color:var(--o);width:43px;height:43px;border-radius:50%}
h2{font:400 clamp(30px,3vw,53px)/1.1 var(--serif);letter-spacing:-.035em}
.heading small{margin-left:auto}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px 20px}
figure{min-width:0}
figure.wide{grid-column:span 2}
figure button{display:block;width:100%;text-align:left;position:relative;overflow:hidden;background:#1a2931}
figure button:after{content:'↗';position:absolute;right:12px;bottom:12px;width:34px;height:34px;color:var(--w);background:#081016c4;border:1px solid #93a4ad77;border-radius:50%;display:grid;place-items:center;transition:.24s;opacity:0}
figure button:hover:after,figure button:focus-visible:after{opacity:1}
figure img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;transition:transform .38s}
.wide img{aspect-ratio:16/9}
figure button:hover img{transform:scale(1.027)}
figcaption{margin-top:14px;align-items:baseline;gap:4px;flex-wrap:wrap}
figcaption b{font:400 clamp(22px,2.1vw,34px)/1.13 var(--serif);letter-spacing:-.02em}
figcaption small{font-size:10px}
.role{display:block;color:var(--gray);font-size:14px;margin-top:5px}
.empty{padding:60px 0;color:var(--o)}
footer{color:var(--gray);padding-block:34px;flex-wrap:wrap}
footer a{color:var(--blue)}
dialog{inset:0;max-height:none;max-width:none;width:100%;height:100%;padding:0;border:0;color:var(--w);background:#060b0f}
dialog[open]{display:grid;grid-template-rows:auto 1fr auto}
.detailhead,.detailfoot{padding:14px 3vw;background:#10191f;flex-wrap:wrap}
.detailhead strong{font:24px var(--serif)}
.detailhead .role{margin-top:2px}
.ops{gap:20px;flex-wrap:wrap}
.ops button{padding:9px 4px}
.ops a{color:var(--blue)}
.ops a:hover{color:var(--o)}
#exit{color:var(--o)}
#viewer{min-height:0;display:flex}
#imageBox{position:relative;min-height:0;flex:1}
#full{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
aside{overflow-y:auto;width:clamp(300px,30%,512px);padding:28px;background:#0e171c;border-left:1px solid #354753;color:#c4d1d4}
aside p{font:16px/1.6 Arial,sans-serif;margin:12px 0 25px}
aside code{display:block;font:12px/1.59 var(--mono);word-break:break-word;margin:8px 0 17px}
.spec,.position{color:var(--gray)}
body:has(dialog[open]){overflow:hidden}
@media(max-width:980px){
 #categories,.options{width:100%;justify-content:space-between}
 #find{width:40%}
 .grid{column-gap:14px}
 .heading small{max-width:34%;text-align:right}
 .hero{display:block}
 .hero button{margin-top:22px}
 .hero img{width:100%}
 .hero:after{background:linear-gradient(90deg,#06101ae0,#07101a67)}
}
@media(max-width:670px){
 header,nav,.ops,.label,.spec{font-size:10px}
 header{letter-spacing:.09em}
 .grid{grid-template-columns:repeat(2,1fr);row-gap:18px}
 #categories{gap:17px}
 .heading{gap:10px}
 .number{width:33px;height:33px}
 .heading small{font-size:10px}
 h1{max-width:325px}
 #viewer{flex-direction:column}
 aside{width:100%;max-height:38%;padding:18px}
 .detailhead,.detailfoot{gap:8px;padding:10px 13px}
 #pages{width:100%;gap:12px}
 nav{position:static}
 .detailfoot .ops{width:100%;gap:10px}
}
</style>
<body id="top">
<header><b><i></i>The Ebb Line</b><a href="manifest.json" target="_blank">Manifest ↗</a></header>
<div class="hero"><img src="visuals24/16.jpg" alt="">
<div><small>South Port &nbsp; / &nbsp; Art archive 24</small><h1>The Borrowed <em>Hour</em></h1>
<p>A ferry came in thirty minutes after the city stopped counting rescues. Who was on board?</p></div>
<button class="label" id="explore">Hotel Lucent &nbsp; ↗</button></div>
<nav aria-label="Image filters">
<div id="categories"></div><div class="options">
<select aria-label="Filter by location" id="station"><option value="-1">All six stops</option></select>
<input id="find" placeholder="Search the archive" aria-label="Search the archive" type="search"><span id="count" role="status"></span></div></nav>
<main id="gallery"></main>
<footer><span>Higgsfield &nbsp; / &nbsp; 48 original PNGs &nbsp; / &nbsp; 48 game JPEGs</span><a href="SHA256SUMS" download>SHA-256 checksums ↓</a><a href="#top">Back to top ↑</a></footer>
<dialog id="reader" aria-labelledby="heading">
<div class="detailhead"><div><strong id="heading"></strong><div class="role" id="subhead"></div></div>
<div class="ops" id="pages"><button id="prev">← Prev</button><span class="position" id="position"></span><button id="next">Next →</button><button id="exit" autofocus>Close ×</button></div></div>
<div id="viewer"><div id="imageBox"><img id="full" alt=""></div><aside id="details" hidden>
<small>Generation prompt</small><p id="prompt"></p><small>Model &nbsp; / &nbsp; Generation ID</small><code id="job"></code>
<small>Original PNG &nbsp; / &nbsp; SHA-256</small><code id="hash"></code></aside></div>
<div class="detailfoot"><div class="spec" id="dimensions"></div><div class="ops"><button id="toggle" aria-controls="details" aria-expanded="false">Details</button><a id="png" target="_blank" rel="noopener">Original PNG ↗</a><a id="jpg" target="_blank" rel="noopener">Game JPEG ↗</a></div></div>
</dialog>
<script>
const collection=__COLLECTION__
const el=id=>document.getElementById(id),make=tag=>document.createElement(tag)
const list=[],sections=[],dialog=el('reader')
let active='All',selection=[],deck=[],slide=0
const label=(tag,text)=>{const m=make(tag);m.textContent=text;return m}
const pad=x=>String(x).padStart(2,'0')
for(let k=0;k<6;k++){
 const site=collection[12+k],option=label('option',site.station)
 option.value=k;el('station').append(option)
 const section=make('section'),title=make('div'),grid=make('div'),number=label('span',pad(k+1))
 title.className='heading';grid.className='grid';number.className='number'
 title.append(number,label('h2',site.station),label('small',site.role))
 sections.push(section);section.append(title,grid);el('gallery').append(section)
 for(const i of [2*k,2*k+1,24+2*k,25+2*k,12+k,18+k,36+2*k,37+2*k]){
  const row=collection[i],f=make('figure'),b=make('button'),img=make('img'),cap=make('figcaption'),role=label('span',row.role)
  if(row.game.width>row.game.height)f.className='wide'
  const kind={Witnesses:'Witness',Contacts:'Contact',Views:'View','Case files':'Case file',Postcards:'Postcard'}[row.kind]
  img.alt=row.title+' · '+row.role;img.src=row.game.path;img.decoding='async';img.loading='lazy'
  b.setAttribute('aria-label','Open '+row.title);b.append(img)
  cap.append(label('b',row.title),label('small',kind));role.className='role'
  f.append(b,cap,role);grid.append(f);list.push([f,row])
  b.onclick=()=>show(i,selection)
 }
}
const empty=label('p','No match. Try a name, vehicle or location.');empty.className='empty';el('gallery').append(empty)
const terms=['All','Witnesses','Contacts','Views','Case files','Postcards']
terms.forEach(type=>{
 const btn=label('button',type)
 btn.onclick=()=>{active=type;filter()}
 el('categories').append(btn)
})
function filter(){
 selection=[]
 const q=el('find').value.trim().toLowerCase(),k=Number(el('station').value)
 for(const [f,r] of list){
  const hit=(k<0||r.stop===k)&&(active==='All'||r.kind===active)&&[r.title,r.role,r.station,r.vehicle,r.kind].join(' ').toLowerCase().includes(q)
  f.hidden=!hit
  if(hit)selection.push(r.index)
 }
 for(const b of el('categories').children)b.setAttribute('aria-pressed',String(b.textContent===active))
 for(const s of sections)s.hidden=!s.querySelector('figure:not([hidden])')
 el('count').textContent=pad(selection.length)+' / 48'
 empty.hidden=!!selection.length
}
el('station').onchange=filter;el('find').oninput=filter;filter()
function show(i,set){
 deck=set;slide=deck.indexOf(i)
 const r=collection[i],s=r.original
 el('heading').textContent=r.title
 el('subhead').textContent=(r.title===r.station?'':r.station+'  ·  ')+r.role
 el('position').textContent=pad(slide+1)+' / '+pad(deck.length)
 el('full').alt=r.title;el('full').src=s.path
 el('dimensions').textContent=s.width+' × '+s.height+'   /   '+(s.size/1048576).toFixed(1)+' MiB'
 el('png').href=s.path;el('jpg').href=r.game.path
 el('prompt').textContent=r.prompt;el('job').textContent=r.model+' / '+r.job;el('hash').textContent=s.sha256;el('details').scrollTop=0
 if(!dialog.open)dialog.showModal()
}
el('explore').onclick=()=>show(16,[12,13,14,15,16,17])
const advance=d=>show(deck[(slide+d+deck.length)%deck.length],deck)
el('prev').onclick=()=>advance(-1);el('next').onclick=()=>advance(1);el('exit').onclick=()=>dialog.close()
el('toggle').onclick=()=>{el('details').hidden=!el('details').hidden;el('toggle').setAttribute('aria-expanded',String(!el('details').hidden))}
dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}}
</script></body></html>"""

def data(obj):
    return json.dumps(obj,ensure_ascii=False,indent=1).encode('utf8')

def build():
    rows,files=sources()
    assert len(set(r['original']['sha256'] for r in rows))==48
    page=PAGE.replace('__COLLECTION__',data(rows).decode('utf8').replace('</','<\\/')).encode('utf8')
    stored={'index.html':page,'manifest.json':data(rows)}
    sums={n:sha256(v).hexdigest() for n,v in stored.items()}
    out.parent.mkdir(exist_ok=True,parents=True)
    with ZipFile(out,'w',compression=ZIP_DEFLATED) as z:
        for name,raw in stored.items():z.writestr(name,raw)
        for name,path in files.items():
            sums[name]=sha256(path.read_bytes()).hexdigest()
            z.write(path,name,compress_type=ZIP_STORED if name.endswith(('.png','.jpg')) else ZIP_DEFLATED)
        z.writestr('SHA256SUMS',''.join(f'{s}  {n}\n' for n,s in sorted(sums.items())))
    with ZipFile(out) as z:
        assert len(z.namelist())==100 and z.testzip() is None
        for name,digest in sums.items():assert sha256(z.read(name)).hexdigest()==digest
    print('Archive verified',out,out.stat().st_size,'bytes',flush=True)

def check():
    from playwright.sync_api import sync_playwright
    with tempfile.TemporaryDirectory() as tmp,ZipFile(out) as z,sync_playwright() as pw:
        z.extractall(tmp)
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--no-sandbox'])
        errors=[]
        p=b.new_page(viewport={'width':1440,'height':969})
        p.on('pageerror',lambda e:errors.append(str(e)[:230]))
        p.on('console',lambda e:errors.append(e.text[:190]) if e.type=='error' else None)
        p.goto((Path(tmp)/'index.html').as_uri())
        assert p.locator('figure:visible').count()==48
        assert p.evaluate("""async()=>{for(const img of document.querySelectorAll('figure img')){img.loading='eager';await img.decode()}return true}""")
        p.screenshot(path='/tmp/gallery24.jpg',quality=90)
        p.locator('figure button').first.click()
        assert p.locator('dialog[open]').count()==1
        for k in range(48):
            ok=p.evaluate("""async()=>{const row=collection[deck[slide]],img=el('full');await img.decode()
             return img.naturalWidth===row.original.width&&img.naturalHeight===row.original.height&&el('heading').textContent===row.title}""")
            assert ok,k
            p.keyboard.press('ArrowRight')
        p.locator('#toggle').click()
        assert p.locator('aside:visible').count()==1
        p.keyboard.press('Escape')
        assert p.locator('dialog[open]').count()==0
        p.locator('#categories button').nth(1).click()
        assert p.locator('figure:visible').count()==12
        p.locator('#station').select_option('2')
        assert p.locator('figure:visible').count()==2
        p.locator('#find').fill('ruth')
        assert p.locator('figure:visible').count()==1
        p.set_viewport_size({'width':390,'height':833})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors[:2]
        b.close()
    print('Offline gallery verified all 48 PNGs, 48 JPEGs, viewer controls, location and search filters',flush=True)

if __name__=='__main__':
    build()
    check()
