"""Assemble Night Desk from the Snow Lake assets without making network requests.
Run python nightdesk20.py [archive.zip] [--verify-browser].
Requires Pillow and ffmpeg. Optional interface checks use Playwright with local Chromium.
"""
import array,argparse,io,json,math,subprocess,sys,zipfile
from pathlib import Path
from PIL import Image
sys.dont_write_bytecode=True
from dialogbank20 import linekey

ROOT=Path(__file__).resolve().parent
HTML=r'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' file: data:; media-src 'self' file: data:">
<title>Night Desk · The Ebb Line</title>
<style>
*{box-sizing:border-box}body,figure,h1,h2,p,blockquote{margin:0}
:root{--gold:#ffc384;--paper:#f6efe4;--muted:#a8bcbb;--line:#344043;--sea:#95dcce;--mono:ui-monospace,'SFMono-Regular',Consolas,monospace}
body{background:radial-gradient(ellipse at 12% 23%,#193236 0%,#101e22 28%,#0a1317 52%,#080f12 92%);color:var(--paper);min-height:100svh;font:16px/1.4 Arial,sans-serif;-webkit-font-smoothing:antialiased}
button,a,input{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;cursor:pointer;text-decoration:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:10px}
button:hover,a:hover{color:white}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--sea);outline-offset:4px}
svg{display:block;width:19px;height:19px;fill:currentColor;flex-shrink:0}
small,.meta,.stamp,.tag,footer{font:11px/1.4 var(--mono);letter-spacing:.13em;text-transform:uppercase}
.shell{max-width:1370px;margin:auto;padding:0 clamp(22px,5vw,74px)}
header,footer,.spread,.side,.track,.label,.foot{display:flex;align-items:center;justify-content:space-between}
header{height:clamp(65px,9.8vh,95px);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:17px}
.brand svg{width:40px;height:34px;color:var(--gold)}
.brand h1{font:400 clamp(25px,2.1vw,32px)/1 Georgia,serif;white-space:nowrap}
.brand small{padding-left:19px;border-left:1px solid #526462;color:var(--sea);letter-spacing:.22em}
.reel{display:flex;gap:22px;align-items:center}
.stamp{color:var(--muted);letter-spacing:.07em}
#all{font-size:13px;border:1px solid #50716f;color:var(--sea);padding:9px 17px;border-radius:30px;font-weight:600}
#all:hover,#all[aria-pressed=true]{background:var(--sea);color:#101a1b}
#all svg{width:15px;height:15px}
.feature{--height:clamp(445px,calc(83svh - 152px),665px);display:grid;grid-template-columns:min(40%,calc(.75 * var(--height))) auto;gap:clamp(35px,6vw,89px);align-items:center;padding:clamp(18px,3.1vh,38px) 0}
figure{position:relative;isolation:isolate;overflow:hidden;width:100%;aspect-ratio:3/4;background:#18272a}
figure img{width:100%;height:100%;object-fit:cover;display:block}
figure:before{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 1px #d1e3df20;pointer-events:none}
figcaption{position:absolute;bottom:0;width:100%;background:linear-gradient(transparent,#021115b5);display:flex;gap:16px;align-items:center;justify-content:space-between;padding:46px 6% 5%}
figcaption .tag{letter-spacing:.12em;color:#eee6dd;font-size:10px}
figcaption a{display:flex;align-items:center;gap:6px;color:#f8ead8;font-size:12px}
figcaption a:hover{text-decoration:underline}
figcaption svg{display:inline-block;width:14px;height:14px}
article{min-width:0;max-width:740px}
.spread{gap:15px}
.meta{color:var(--gold);font-size:12px;letter-spacing:.12em}
.side{gap:10px;white-space:nowrap;color:var(--muted)}
.side b{color:var(--paper);font-weight:400}
h2{font:normal clamp(46px,min(5.3vw,7.8vh),78px)/1.07 Georgia,serif;letter-spacing:-.039em;margin:clamp(15px,2.5vh,29px) 0 8px}
.role{color:var(--muted);display:flex;align-items:center;gap:14px;font-size:15px}
.role i{display:block;width:4px;height:4px;border-radius:50%;background:var(--sea)}
.tabs{display:flex;gap:28px;margin-top:clamp(21px,4vh,47px);border-bottom:1px solid var(--line)}
.tabs button{font-size:14px;font-weight:500;padding:0 0 11px;border-bottom:2px solid transparent;margin-bottom:-1px;color:var(--muted)}
.tabs button[aria-pressed=true]{border-color:var(--sea);color:var(--sea)}
.tabs button:hover{color:var(--paper)}
.tabs span{font:11px var(--mono);color:#839b9b}
.transcript{margin:clamp(15px,2.6vh,31px) 0 clamp(19px,2.9vh,36px);min-height:clamp(139px,19vh,180px)}
blockquote{font:400 clamp(21px,min(2vw,3vh),29px)/1.41 Georgia,serif;color:#e9e3d8;max-width:43ch;text-wrap:pretty}
.question{color:var(--sea);font-size:15px;margin-bottom:9px}
.question:empty{display:none}
.track{gap:clamp(9px,1.1vw,18px)}.player{display:flex;gap:8px;align-items:center;flex-shrink:0}
.skip{width:32px;height:43px;color:var(--muted)}.skip:hover{color:var(--gold)}
#play{width:56px;height:56px;background:var(--gold);color:#132229;border-radius:50%}
#play:hover{background:#ffdaa9}#play svg{width:22px;height:22px}
.wave{position:relative;flex-grow:1;height:54px}
.wave svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wave input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;appearance:none}
.wave:focus-within{outline:1px solid var(--gold);outline-offset:3px}
.time{font:12px/1.45 var(--mono);color:var(--muted)}.time b{display:block;color:var(--gold);font-weight:500}
#fail{color:#ffc8a5;font-size:13px;margin-top:10px}
nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border-top:1px solid #354446;border-bottom:1px solid #354446}
.entry{justify-content:flex-start;gap:clamp(8px,1vw,15px);padding:15px clamp(5px,1vw,14px);text-align:left;position:relative;min-width:0}
.entry[aria-current=true]{background:linear-gradient(0deg,#ffbf7e16,transparent);box-shadow:inset 0 2px var(--gold)}
.entry[aria-current=true] strong{color:var(--gold)}
.entry:nth-child(even):not(:last-child){border-right:1px solid var(--line)}
.entry:hover{background:#bbf4f00d}
.entry img{display:block;width:clamp(39px,4.18vw,61px);height:clamp(50px,5.04vw,73px);object-fit:cover;object-position:center 35%;filter:grayscale(.63) brightness(.78)}
.entry:is([aria-current=true],:hover) img{filter:none}
.entry span{display:flex;flex-direction:column;gap:5px}
.entry strong{font-weight:500;font-size:clamp(13px,1.1vw,16px);line-height:1.22}
.entry small{color:#94acae;font-size:10px}
footer{color:#90a7a7;letter-spacing:.07em;font-size:10px;padding:16px 0 20px;gap:15px}
footer a:hover{text-decoration:underline}
@media(max-width:920px){
 .feature{grid-template-columns:36% auto;gap:30px}
 .meta{font-size:11px}
 .entry{flex-direction:column;text-align:center}.entry img{width:54px;height:64px}.entry small{display:none}
 .transcript{min-height:174px}
}
@media(max-width:700px){
 .shell{padding:0 20px}.brand{gap:10px}.brand h1{font-size:24px}.brand svg{width:31px}
 .brand small,.stamp,footer .links{display:none}
 .feature{display:grid;grid-template-columns:42% minmax(0,1fr);gap:0 17px;align-items:center;padding:22px 0}
 .info{grid-column:2;grid-row:1}
 article{display:contents}
 .tabs,.transcript,.track,#fail{grid-column:1/-1}
 .tabs{margin-top:23px}
 figure{grid-row:1;grid-column:1}
 figcaption{padding:24px 9px 8px}
 figcaption .tag{display:none}figcaption a{font-size:11px}
 h2{font-size:clamp(32px,7.5vw,44px);margin:14px 0 10px;line-height:1.06}
 .spread{align-items:flex-start;flex-direction:column;gap:0}.meta{font-size:10px;letter-spacing:.072em}
 .side{display:none}
 .role{font-size:13px;display:block}.role i{display:none}.role span{display:block}.role span:nth-child(3){color:var(--sea);font-size:12px;margin-top:2px}
 .transcript{min-height:0;margin:17px 0}blockquote{font-size:20px;line-height:1.36}
 .question{font-size:14px}#play{width:48px;height:48px}.player{gap:3px}.track{gap:8px}
 nav{grid-template-columns:repeat(3,1fr)}
 .entry{gap:6px;padding:10px 2px;border-right:0!important}
 .entry img{width:51px;height:54px}.entry strong{font-size:12px}
 footer{font-size:10px;line-height:1.5;justify-content:center;text-align:center}
}
@media(max-width:370px){.shell{padding:0 14px}.role span:nth-child(3){display:none}h2{font-size:28px}#all{padding:8px 11px}.skip{width:27px}}
</style></head>
<body>
<svg width="0" height="0" style="position:absolute;visibility:hidden" aria-hidden="true"><defs>
<path id="p" d="M5 2.8v18.4L21 12z"/>
<path id="pause" d="M5 3h5v18H5zm9 0h5v18h-5z"/>
<path id="next" d="M5 5v14l11-7zm12 0h2v14h-2z"/>
<path id="list" d="M2 4h20v2H2zm0 7h11v2H2zm0 7h11v2H2zm14-8 7 5-7 5z"/>
</defs></svg>
<div class="shell">
<header><div class="brand">
<svg viewBox="0 0 44 36" aria-hidden="true"><path d="M1 11h3v14H1zm6-6h3v26H7zm6-4h3v34h-3zm6 8h3v18h-3zm6 5h3v8h-3zm6-8h3v24h-3zm6 5h3v14h-3z"/></svg>
<h1>Night Desk</h1><small>The Ebb Line</small></div>
<div class="reel"><span class="stamp">6 callers &nbsp; / &nbsp; 12 recordings</span>
<button id="all" aria-pressed="false"><svg viewBox="0 0 24 24"><use href="#list"/></svg><span>Play all</span></button></div></header>
<main class="feature">
<figure><img id="portrait" alt="">
<figcaption><span class="tag">Snow Lake &nbsp; / &nbsp; <span id="tag"></span></span>
<a id="full" target="_blank" rel="noopener">View original <svg viewBox="0 0 24 24"><path d="M5 6v2h10L4 19l1.5 1.5 11-11V19H19V6z"/></svg></a></figcaption></figure>
<article>
<section class="info" aria-live="polite">
<div class="spread"><div id="case" class="meta"></div><small class="side">Caller <b id="number"></b> / 06</small></div>
<h2 id="name"></h2><div class="role"><span id="role"></span><i></i><span id="place"></span></div>
</section>
<div class="tabs" aria-label="Recording">
<button id="line">Statement <span></span></button><button id="answer">Follow-up <span></span></button>
</div>
<div class="transcript" aria-live="polite"><p id="ask" class="question"></p><blockquote id="quote"></blockquote></div>
<div class="track">
<div class="player">
<button class="skip" id="prev" aria-label="Previous recording"><svg viewBox="0 0 24 24"><use href="#next" transform="translate(24 0) scale(-1 1)"/></svg></button>
<button id="play" aria-label="Play"><svg viewBox="0 0 24 24"><use href="#p"/></svg></button>
<button class="skip" id="advance" aria-label="Next recording"><svg viewBox="0 0 24 24"><use href="#next"/></svg></button>
</div>
<div class="wave"><svg id="bars" aria-hidden="true" viewBox="0 0 320 52" preserveAspectRatio="none"></svg>
<input type="range" id="seek" min="0" max="1000" step="1" value="0" aria-label="Seek in recording"></div>
<div class="time"><b id="elapsed"></b><span id="length"></span></div>
</div>
<p id="fail" hidden>Audio unavailable. Extract the entire archive, then open index.html.</p>
</article></main>
<nav aria-label="Choose caller" id="cast"></nav>
<footer><span>The Ebb Line &nbsp; / &nbsp; V20 &nbsp; · &nbsp; Higgsfield portraits</span><span class="links">← → &nbsp; Recordings &nbsp; / &nbsp; Space &nbsp; Play or pause</span></footer>
</div>
<audio id="audio" preload="auto"></audio>
<script id="collection" type="application/json">__CLIPS__</script>
<script>
'use strict';
const rows=JSON.parse(document.querySelector('#collection').textContent);
const $=id=>document.getElementById(id), say=(id,value)=>$(id).textContent=value, audio=$('audio');
const pad=n=>String(n).padStart(2,'0'),time=t=>'0:'+pad(Math.floor(t||0));
let n=0,queue=false,cycle=0,raf=0;
const length=()=>Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:rows[n>>1].clips[n%2].seconds;
const playState=()=>{
 const playing=!audio.paused&&!audio.ended;
 $('play').setAttribute('aria-label',playing?'Pause':'Play');
 $('play').querySelector('use').setAttribute('href',playing?'#pause':'#p');
 $('all').setAttribute('aria-pressed',String(queue));
 $('all').querySelector('span').textContent=queue?'Stop all':'Play all';
};
function update(){
 const t=audio.currentTime||0,p=t/length();
 $('seek').value=1000*p;
 $('seek').setAttribute('aria-valuetext',time(t)+' of '+time(length()));
 say('elapsed',time(t));say('length',time(length()));
 $('ink').setAttribute('width',String(320*p));
}
function frame(){
 update();if(!audio.paused&&!audio.ended)raf=requestAnimationFrame(frame);
}
async function start(){
 const token=cycle;
 try{await audio.play()}catch(e){
  if(token===cycle&&e.name!=='AbortError'){queue=false;$('fail').hidden=false;playState()}
 }
}
function load(i,play=false,chain=false){
 cycle++;audio.pause();cancelAnimationFrame(raf);n=(i+12)%12;queue=chain;
 const a=rows[n>>1],b=a.clips[n%2];
 $('fail').hidden=true;
 if($('portrait').getAttribute('src')!==a.image)$('portrait').src=a.image;
 $('portrait').alt=a.name+' · '+a.role;$('full').href=a.image;
 say('tag',a.place);say('case','Case '+pad(1+Math.floor(n/4))+'   /   '+a.story);
 say('number',pad(1+(n>>1)));say('name',a.name);say('role',a.role);say('place',a.place);
 say('ask',n%2?a.ask:'');say('quote','“'+b.text+'”');
 for(let j=0;j<2;j++){
  const tab=$(j?'answer':'line');
  tab.setAttribute('aria-pressed',String(j===n%2));
  tab.querySelector('span').textContent=time(a.clips[j].seconds);
 }
 for(const [j,e] of [...$('cast').children].entries())e.setAttribute('aria-current',String((n>>1)===j));
 const bars=b.wave.map((v,j)=>'<rect x="'+(4*j+1)+'" y="'+(26-v)+'" width="2.48" height="'+v*2+'" rx="1.2"/>').join('');
 $('bars').innerHTML='<defs><clipPath id="fill"><rect id="ink" x="0" y="0" width="0" height="52"/></clipPath><g id="shapes">'+bars+'</g></defs><use href="#shapes" fill="#557477"/><use href="#shapes" fill="#ffc384" clip-path="url(#fill)"/>';
 audio.src=b.file;audio.load();update();playState();if(play)start();
}
function change(delta){load(n+delta,!audio.paused)}
function toggle(){if(audio.paused){if(audio.ended)audio.currentTime=0;start()}else audio.pause()}
rows.forEach((a,i)=>{
 const b=document.createElement('button');
 b.className='entry';b.innerHTML='<img alt="" src="'+a.image+'"><span><small>'+pad(i+1)+'</small><strong></strong></span>';
 b.querySelector('strong').textContent=a.name;
 b.onclick=()=>load(i*2,!audio.paused);$('cast').appendChild(b);
});
$('play').onclick=toggle;
$('prev').onclick=()=>change(-1);
$('advance').onclick=()=>change(1);
$('line').onclick=()=>load(n-n%2,!audio.paused);
$('answer').onclick=()=>load(n-n%2+1,!audio.paused);
$('all').onclick=()=>queue?load(n):load(0,true,true);
$('seek').oninput=()=>{audio.currentTime=Number($('seek').value)/1000*length();update()};
audio.onplay=()=>{cancelAnimationFrame(raf);playState();frame()};
audio.onpause=()=>{playState();update()};
audio.onloadedmetadata=update;audio.onseeked=update;
audio.onerror=()=>{queue=false;$('fail').hidden=false;playState()};
audio.onended=()=>{if(queue&&n<11)load(n+1,true,true);else{queue=false;playState();update()}};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Space'&&(!e.target.closest('button')||e.target.matches('#play'))){e.preventDefault();toggle()}
 if(e.target.type!=='range'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
});
load(0);
</script></body></html>'''

def waveform(data):
    pcm=subprocess.run(['ffmpeg','-v','error','-threads','1','-i','pipe:0','-ac','1','-ar','8000','-f','s16le','pipe:1'],input=data,capture_output=True,check=True).stdout
    samples=array.array('h',pcm)
    if sys.byteorder!='little':samples.byteswap()
    assert len(samples)>8000 and max(samples)>200
    levels=[]
    for j in range(80):
        chunk=samples[j*len(samples)//80:(j+1)*len(samples)//80]
        levels.append(math.sqrt(sum(x*x for x in chunk)/len(chunk)))
    return round(len(samples)/8000,4),[max(1,round(23*(v/max(levels))**.64)) for v in levels]

def build(out):
    rows=[]
    payload={}
    for name in ['callers20.json','portraits20.json']:
        payload[name]=(ROOT/name).read_bytes()
    callers=json.loads(payload['callers20.json'])
    portraits=json.loads(payload['portraits20.json'])
    places=[r['name'] for r in json.loads((ROOT/'script20.json').read_text())]
    assert len(callers)==3 and len(portraits)==6
    for group in callers:
        for person in group[2]:
            i=len(rows)
            assert portraits[i]['index']==i+22
            im=f'originals20/{i+22}.png'
            payload[im]=(ROOT.parent/im).read_bytes()
            with Image.open(io.BytesIO(payload[im])) as pic:
                assert pic.format=='PNG' and pic.width>1000
                pic.verify()
            row=dict(name=person['name'],role=person['role'],ask=person['ask'],story=group[0],
                     place=places[person['level']],image=im,clips=[])
            for field in ['line','answer']:
                text=person[field]
                filename='voices19/'+linekey(i+24,text)+'.mp3'
                data=payload[filename]=(ROOT/filename).read_bytes()
                seconds,wave=waveform(data)
                row['clips'].append(dict(text=text,file=filename,seconds=seconds,wave=wave))
            rows.append(row)
    doc=HTML.replace('__CLIPS__',json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
    with zipfile.ZipFile(out,'w') as f:
        f.writestr('index.html',doc.encode(),compress_type=zipfile.ZIP_DEFLATED)
        for name,data in payload.items():
            f.writestr(name,data)
    with zipfile.ZipFile(out) as f:
        assert len(f.namelist())==21 and f.testzip() is None
        for path,data in payload.items():assert data==f.read(path)
    print(out,'—',out.stat().st_size,'bytes. Verified 6 original PNGs, 12 MP3s,',
          round(sum(q['seconds'] for r in rows for q in r['clips']),2),'seconds.',flush=True)

def check_browser(path):
    import shutil
    from playwright.sync_api import sync_playwright
    # Supply the archive from memory. The browser has no network or local server.
    with zipfile.ZipFile(path) as f:assets={n:f.read(n) for n in f.namelist()}
    prefix='file:///nightdesk/'
    def serve(route):
        url=route.request.url
        assert url.startswith(prefix),url
        key=url[len(prefix):]
        kind={'.png':'image/png','.mp3':'audio/mpeg','.html':'text/html; charset=utf-8'}[Path(key).suffix]
        route.fulfill(body=assets[key],content_type=kind)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else shutil.which('chromium'),args=['--disable-background-networking','--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':760},offline=True)
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.route('**/*',serve)
        page.goto(prefix+'index.html')
        page.wait_for_function("()=>Array.from(document.images).every(x=>x.naturalWidth>1000)")
        for i in range(12):
            if i%2==0:page.locator('.entry').nth(i//2).click()
            else:page.locator('#answer').click()
            page.wait_for_function('v=>n===v&&audio.readyState>=2&&audio.duration>1&&document.querySelector("#portrait").naturalWidth>1000',arg=i)
            assert page.evaluate('''()=>audio.getAttribute('src')===rows[n>>1].clips[n%2].file&&
            Math.abs(audio.duration-rows[n>>1].clips[n%2].seconds)<.15&&$('portrait').getAttribute('src')===rows[n>>1].image&&
            $('quote').textContent.includes(rows[n>>1].clips[n%2].text)&&$('fail').hidden''')
            page.locator('#play').click()
            page.wait_for_function('()=>audio.currentTime>.02')
            page.locator('#play').click()
        page.locator('#all').click()
        page.wait_for_function('()=>queue&&n===0&&!audio.paused&&audio.currentTime>0')
        page.evaluate('audio.currentTime=length()-.08')
        page.wait_for_function('()=>n===1&&!audio.paused')
        page.locator('#all').click()
        for w,h in [(1440,900),(1140,710),(800,900),(390,844),(320,630)]:
            page.set_viewport_size({'width':w,'height':h})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,h)
        assert not errors,errors
        browser.close()
    print('Offline gallery passed. 6 portrait switches, 12 playable tracks, automatic advance, and 5 viewport sizes.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Build the Snow Lake interview gallery')
    parser.add_argument('out',type=Path,nargs='?',default=Path('/mnt/data/Night_Desk_V20.zip'))
    parser.add_argument('--verify-browser',action='store_true')
    args=parser.parse_args()
    build(args.out)
    if args.verify_browser:check_browser(args.out)
