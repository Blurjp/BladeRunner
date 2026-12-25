"""Assemble the standalone art archive for The Last Crossing from the game art and source PNGs."""
from hashlib import sha256
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile
import json

from PIL import Image

BASE = Path(__file__).resolve().parent
OUTPUT = Path("/mnt/data/Higgsfield_V22.zip")
MANIFEST = BASE / "artwork22.json"
ART = json.loads(MANIFEST.read_text(encoding="utf-8"))
NAMES = [row["name"] for row in json.loads((BASE / "mile21.json").read_text(encoding="utf-8"))]
assert len(NAMES) == 6 and [item["index"] for item in ART] == list(range(24))
assert all(a["resolution"] == "2k" and a["prompt"] and a["model"] == "seedream_5_5" for a in ART)
# Only venue names are imported from the story file. Captions describe what is visible.
KINDS = ["Location view", "Ad print", "Costume", "Evidence"]
STOPS = ["Taxi workshop", "Hotel", "Rescue heliport", "Industrial bakery", "Rail relay", "Weather observatory"]
ALT = [
    "Amber taxi lights cross a stormy sky above wet streets and steaming hangars.",
    "Airships pass gilded towers as elevated roads curve over the reservoir at sunset.",
    "The red wing of a rescue aircraft stretches over pale blue buildings and skybridges.",
    "Conveyors reach from a cluster of copper silos to the industrial waterfront.",
    "A train crosses a maze of elevated tracks beneath turquoise lights in the rain.",
    "A rooftop dish points toward balloons drifting over towers in the morning mist.",
    "A white heron flies above a city skyline at violet dusk.",
    "Amber perfume and a dark red flower stand by a window overlooking a gold spire.",
    "A luminous jellyfish trails blue filaments between concentric charts of light.",
    "A red train crosses wheat fields on a stone viaduct beneath a golden sun.",
    "An enormous white eel winds around a railway bridge in a turquoise city print.",
    "A glass sphere contains a spiral galaxy reflected against a city of spires.",
    "Blue cab jacket with a checkerboard patch, yellow cuffs and a worn tool belt.",
    "Ivory uniform coat with gold trim and a narrow belt over black trousers.",
    "White rescue suit with a red harness, reinforced knees and white boots.",
    "Long brown leather apron over a blue work shirt with rolled sleeves.",
    "Orange safety harness over charcoal workwear with a violet pouch at the hip.",
    "Burgundy coat with brass rings, leather straps and a long, flared hem.",
    "A perforated ticket and an ivory ring lie among black granules on a wet bench.",
    "A yellow life jacket and a white whistle rest on a blue passenger seat.",
    "A battered electrical unit with an exposed copper coil sits on a steel worktable.",
    "A folded paper pinwheel and blue wristband lie in sunlight on a tiled sill.",
    "A faded photograph of a flooded clock tower lies among rusty metal tools.",
    "Two keys on a pink cord and a red flashlight rest on a wooden table.",
]
STYLE = """
:root{color-scheme:dark;--ink:#090e13;--white:#f5f0e7;--mist:#a6b3be;--line:#34404a;--gold:#f5c287;--margin:clamp(18px,4.1vw,88px);--serif:Georgia,'Times New Roman',serif;--mono:'SFMono-Regular',Consolas,'Liberation Mono',monospace}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--white);font:15px/1.55 system-ui,-apple-system,sans-serif}
button,a,summary{font:inherit;color:inherit;cursor:pointer;text-decoration:none}
button{padding:0;border:none;background:none}
button:hover,a:hover,summary:hover{color:var(--gold)}
:focus-visible{outline:2px solid var(--gold);outline-offset:4px}
svg{display:block}
.wrap{width:min(1610px,100% - 2 * var(--margin));margin:auto}
.bar{position:sticky;top:0;z-index:3;background:#090e13f5;border-bottom:1px solid #38424b}
.bar .wrap,.mark,.nav,figcaption,.links,footer,.title,.toolbar,.actions{display:flex;align-items:center;justify-content:space-between}
.bar .wrap{height:62px}
.mark,.label,.nav,.caption,.code,.links,.actions,footer,.eyebrow{font:500 12px/1.55 var(--mono);letter-spacing:.085em;text-transform:uppercase}
.mark{gap:13px;letter-spacing:.17em;font-weight:700;color:var(--white)}
.mark svg{width:40px;color:var(--gold)}
.nav{gap:clamp(16px,3vw,52px);color:#d3dce0}
.nav details{position:relative}
summary{list-style:none}
summary::-webkit-details-marker{display:none}
summary::after{content:'';display:inline-block;vertical-align:.23em;width:.37em;height:.37em;border:solid var(--gold);border-width:0 1px 1px 0;transform:rotate(45deg);margin-left:8px}
a[target="_blank"]::after{content:'';display:inline-block;width:.75em;height:.75em;margin-left:.37em;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http%3A//www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1 11 10.5 1.5M2 1.5h8.5V10' fill='none' stroke='%23e3bd90' stroke-width='1.5'/%3E%3C/svg%3E")}
details[open]>summary::after{transform:rotate(225deg);vertical-align:.02em}
.nav ol{background:#101923;position:absolute;right:0;top:31px;min-width:278px;margin:0;padding:9px 21px;list-style:none;border:1px solid var(--line);box-shadow:0 22px 42px #0007}
.nav li+li{border-top:1px solid var(--line)}
.nav li a{display:flex;gap:14px;align-items:center;padding:12px 0}
.nav li span{font-size:11px;color:var(--gold)}
.title{padding:clamp(24px,3.65vw,70px) 0;align-items:flex-end;gap:12px}
h1,h2,p,figure{margin:0}
h1{font:normal clamp(56px,6.8vw,116px)/.94 var(--serif);letter-spacing:-.057em}
h1 em{font-weight:400;color:var(--gold)}
.code{display:block;margin-bottom:13px;color:var(--gold)}
.title p{text-align:right;color:var(--mist);margin-bottom:3px;font-size:clamp(13px,1.05vw,17px)}
.title p b{display:block;font-weight:500;color:#e6edf0;margin-bottom:3px}
.stop{scroll-margin-top:78px;padding-bottom:clamp(46px,7vw,118px)}
.frame{display:block;position:relative;cursor:zoom-in;background:#141e29}
.frame img{display:block;width:100%;height:auto}
.over{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(20px,3.4vw,64px);background:linear-gradient(24deg,#01060acc,transparent 54%)}
.over .eyebrow{letter-spacing:.17em;color:#ffdda5;display:flex;gap:15px;align-items:center;text-shadow:0 1px 6px #000}
.over .eyebrow:before{content:'';height:1px;width:41px;background:currentColor}
h2{font:normal clamp(33px,5.1vw,90px)/1.15 var(--serif);letter-spacing:-.04em;margin-top:5px;text-shadow:0 4px 20px #0007;color:var(--white)}
.plates{display:grid;grid-template-columns:2.005fr 1fr 1fr;gap:clamp(16px,1.8vw,36px);margin-top:clamp(21px,2.25vw,36px)}
.plates figure{min-width:0}
.frame::after{content:'+';position:absolute;right:15px;top:15px;width:37px;height:37px;text-align:center;background:#0a0d12bb;color:#fff;font:21px/37px system-ui;opacity:0;transition:opacity .15s}
.frame:is(:hover,:focus-visible)::after{opacity:1}
figcaption{border-bottom:1px solid var(--line);padding:12px 0;gap:8px 16px;flex-wrap:wrap}
.caption{display:flex;align-items:center;gap:12px;letter-spacing:.07em}
.caption span{font:11px/1.6 var(--mono);letter-spacing:.02em;color:var(--mist);white-space:nowrap}
.links,.actions{gap:15px;letter-spacing:.03em;text-transform:none;font:13px/1.5 system-ui,sans-serif;color:var(--white)}
.links summary,.links a,.actions button,.actions a{display:inline-block;padding:4px 0}
.links summary{color:var(--gold)}
.links details[open]{align-self:stretch;max-width:40ch}
.links details p{color:#cad6de;margin:.7em 0;line-height:1.5}
footer{border-top:1px solid var(--line);padding:23px 0 42px;gap:15px;color:var(--mist)}
dialog{background:#070b10;color:var(--white);border:none;padding:0;width:100vw;max-width:none;height:100%;max-height:none}
dialog[open]{display:grid;grid-template-rows:auto 1fr auto}
body:has(dialog[open]){overflow:hidden}
dialog::backdrop{background:#06090d}
.toolbar{gap:13px;padding:14px 3vw;flex-wrap:wrap}
.toolbar:first-child{border-bottom:1px solid var(--line)}
.toolbar:last-child{border-top:1px solid var(--line)}
dialog .actions{gap:clamp(10px,2vw,35px);font-size:15px}
.actions button,.actions a{min-height:34px}
#part,#toggle[aria-expanded=true]{color:var(--gold)}
#light{display:flex;min-height:0;min-width:0}
#view{flex:1;min-width:0;overflow:hidden;display:grid;place-items:center;padding:12px}
#view img{width:100%;height:100%;object-fit:contain;min-height:0;transition:opacity .16s}
#view img.wait{opacity:.22}
#side{width:clamp(326px,34vw,525px);padding:clamp(20px,2.25vw,48px);background:#101a23;min-height:0}
#side:not([hidden]){display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:14px}
#side .code{margin:0}
#side p{font:normal clamp(17px,1.28vw,26px)/1.48 var(--serif);overflow:auto;scrollbar-width:thin;scrollbar-color:#52606a transparent;padding-right:7px}
#side button{color:var(--gold);text-align:left;padding:11px 0 0;border-top:1px solid var(--line)}
#album{font-size:clamp(16px,1.35vw,21px);font-weight:500;letter-spacing:-.02em}
#status{font:12px var(--mono);line-height:1.5;color:var(--mist)}
#status strong{font-weight:400;color:var(--white)}
@media(max-width:1300px){.plates figcaption{display:block}.plates .links{justify-content:flex-start;margin-top:3px}}
@media(max-width:820px){
 .title{display:block}.title p{margin:14px 0 0;text-align:left}.title p b{display:inline;margin-right:1em}
 .plates{grid-template-columns:1fr 1fr}.plates figure:first-child{grid-column:1/-1}
 .plates figure:first-child figcaption{display:flex}
 #light{flex-direction:column}#side{width:100%;max-height:45%;padding:18px 24px}
 #side p{font-size:17px;margin:.6em 0}.toolbar{padding:10px 4vw;gap:5px 14px}
 .actions button,.actions a{font-size:14px}.nav ol{right:-25px}
}
@media(max-width:550px){
 .mark,.nav,.caption,.code,.eyebrow,footer{font-size:10px}
 .mark{gap:8px;letter-spacing:.08em}.mark svg{width:25px}.nav{gap:14px}.bar .wrap{height:52px}
 .title p b{display:block}.stop{scroll-margin-top:65px}
 .over{padding:15px}.over .eyebrow{font-size:9px;gap:10px}.over .eyebrow:before{width:22px}
 .plates{display:block;margin-top:20px}
 .plates figure+figure{margin-top:23px}
 figcaption,.plates figcaption{display:flex;padding:9px 0;gap:5px 12px}.caption{gap:8px}.caption span{font-size:10px}
 .links{gap:12px;font-size:12px}.links summary::after{margin-left:4px}
 .toolbar .actions{gap:16px}.toolbar #album{width:100%}
 .toolbar:first-child .actions{width:100%}
 #status{flex-basis:100%}.toolbar:last-child .actions{flex-grow:1}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
"""
SCRIPT = """
(()=>{
const get=id=>document.getElementById(id), nav=get('nav'), dialog=get('reader')
document.addEventListener('click',e=>{if(!e.target.closest('summary'))nav.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav.open=false})
if(!dialog.showModal)return
const cards=Array.from(document.querySelectorAll('figure'))
let index=0
function expose(open){
 get('side').hidden=!open
 get('toggle').setAttribute('aria-expanded',String(open))
}
function show(n,info){
 index=(cards.length+n)%cards.length
 const card=cards[index], image=card.querySelector('img'),link=card.querySelector('.frame')
 const number=String(index+1).padStart(2,'0')
 get('part').textContent=number+' / 24'
 get('album').textContent=card.closest('section').querySelector('h2').textContent+'  ·  '+card.dataset.kind
 get('original').href=link.href
 get('compact').href=image.src
 get('pixels').textContent=card.dataset.size
 get('text').textContent=card.querySelector('details p').textContent
 get('copy').textContent='Copy prompt'
 get('text').scrollTop=0
 // Keep one large PNG decoded at a time.
 const full=get('photo')
 full.alt=image.alt
 full.className='wait'
 full.onload=()=>full.className=''
 full.onerror=()=>{full.onerror=null;full.src=image.src}
 full.src=link.href
 expose(info)
 if(!dialog.open)dialog.showModal()
}
for(const [n,card] of cards.entries()){
 card.querySelector('.frame').addEventListener('click',e=>{
  if(e.altKey||e.metaKey||e.shiftKey||e.ctrlKey)return
  e.preventDefault();show(n,false)
 })
 card.querySelector('summary').addEventListener('click',e=>{e.preventDefault();show(n,true)})
}
function move(by){show(index+by,!get('side').hidden)}
get('prev').onclick=()=>move(-1)
get('next').onclick=()=>move(1)
get('close').onclick=()=>dialog.close()
get('toggle').onclick=()=>expose(get('side').hidden)
dialog.addEventListener('close',()=>{get('photo').removeAttribute('src')})
dialog.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowLeft')move(-1)
 if(e.key==='ArrowRight')move(1)
 if(e.key.toLowerCase()==='p')expose(get('side').hidden)
})
get('copy').onclick=async()=>{
 const paragraph=get('text'),button=get('copy')
 try{await navigator.clipboard.writeText(paragraph.textContent);button.textContent='Copied'}
 catch{
  const sel=getSelection(),range=document.createRange()
  range.selectNodeContents(paragraph);sel.removeAllRanges();sel.addRange(range)
  button.textContent=document.execCommand('copy')?'Copied':'Selected · use Copy'
 }
}
})()
"""


def source_pairs():
    for suffix, folder, directory in [("png", "originals22", BASE.parent), ("jpg", "visuals22", BASE)]:
        for number in range(24):
            name = f"{folder}/{number}.{suffix}"
            yield name, directory / name
    yield MANIFEST.name, MANIFEST


def figure(i, files):
    group, stop = divmod(i, 6)
    jpg, png = f"visuals22/{i}.jpg", f"originals22/{i}.png"
    with Image.open(files[jpg]) as f:
        width, height = f.size
        assert f.format == "JPEG"
        f.verify()
    with Image.open(files[png]) as f:
        sizes = f"{f.width} × {f.height}"
        assert f.format == "PNG" and max(f.width, f.height) >= 2048
        assert abs(width / height - f.width / f.height) < .001
        assert (f.height > f.width) == (6 <= i < 18)
        f.verify()
    item = ART[i]
    kind = KINDS[group]
    heading = ""
    if not group:
        heading = f'<div class="over"><span class="eyebrow">{stop+1:02} &nbsp;/&nbsp; {STOPS[stop]}</span><h2 id="t{stop+1}">{escape(NAMES[stop])}</h2></div>'
    fetch = 'fetchpriority="high"' if i == 0 else 'decoding="async" loading="lazy"'
    return f"""
    <figure data-kind="{kind}" data-size="{sizes}">
      <a class="frame" href="{png}" target="_blank" rel="noopener" title="View {kind.lower()} at full resolution">
        <img src="{jpg}" {fetch} width="{width}" height="{height}" alt="{escape(ALT[i])}">{heading}
      </a>
      <figcaption>
        <div class="caption">{kind}<span>{sizes}</span></div>
        <div class="links">
          <a href="{png}" target="_blank" rel="noopener" title="Open original PNG">PNG</a>
          <a href="{jpg}" target="_blank" rel="noopener" title="Open in-game JPEG">JPEG</a>
          <details><summary>Prompt</summary><p>{escape(item['prompt'])}</p></details>
        </div>
      </figcaption>
    </figure>"""


def gallery(files):
    stops, index = [], []
    for k, name in enumerate(NAMES):
        index.append(f'<li><a href="#stop{k+1}"><span>{k+1:02}</span>{escape(name)}</a></li>')
        plates = "".join(figure(i + k, files) for i in (18, 6, 12))
        stops.append(f'<section class="stop" id="stop{k+1}" aria-labelledby="t{k+1}">{figure(k, files)}<div class="plates">{plates}</div></section>')
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>The Last Crossing · The Ebb Line · Art archive 22</title>
<style>{STYLE}</style>
</head>
<body id="top">
<header class="bar"><div class="wrap">
<a class="mark" href="#top">
<svg viewBox="0 0 50 28" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="M0 14h13L25 2h25M7 20h9L28 8h16M14 26h5l12-12h7"/></svg>
The Ebb Line</a>
<nav class="nav" aria-label="Locations and files">
<details id="nav"><summary>Six stops</summary><ol>{''.join(index)}</ol></details>
<a target="_blank" rel="noopener" href="artwork22.json">Manifest</a>
</nav></div></header>
<main class="wrap">
<div class="title"><div><span class="code">Skywalks &nbsp; / &nbsp; Art archive 22</span><h1>The Last <em>Crossing</em></h1></div>
<p><b>24 images &nbsp; / &nbsp; Higgsfield · Seedream 5.5</b>Six locations, six prints, six costumes and six clues.</p></div>
{''.join(stops)}
</main>
<footer class="wrap"><span>Original PNGs &nbsp; / &nbsp; In-game JPEGs</span><a href="#top">Top ↑</a></footer>
<dialog id="reader" aria-labelledby="album">
<div class="toolbar"><div id="album" aria-live="polite"></div>
<div class="actions"><button id="prev" type="button" aria-label="Previous image">← Prev</button><span class="label" id="part"></span><button id="next" type="button" aria-label="Next image">Next →</button><button id="close" type="button" autofocus>Close ×</button></div></div>
<div id="light">
<div id="view"><img id="photo" alt=""></div>
<aside id="side" hidden><div class="code">Generation prompt</div><p id="text"></p><button id="copy" type="button">Copy prompt</button></aside>
</div>
<div class="toolbar">
<div id="status"><strong id="pixels"></strong> &nbsp; / &nbsp; Seedream 5.5</div>
<div class="actions">
<button type="button" id="toggle" aria-controls="side" aria-expanded="false">Prompt</button>
<a target="_blank" rel="noopener" id="original">Original PNG</a><a target="_blank" rel="noopener" id="compact">Game JPEG</a>
</div></div>
</dialog>
<script>{SCRIPT}</script>
</body></html>"""


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids = set(), set()
        self.images = self.sections = self.figures = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids
            self.ids.add(attrs["id"])
        for name in ("href", "src"):
            if name in attrs:
                self.refs.add(attrs[name])
        self.images += tag == "img" and "src" in attrs
        self.sections += tag == "section"
        self.figures += tag == "figure"


def build():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    files = dict(source_pairs())
    page = gallery(files)
    links = Links()
    links.feed(page)
    assert (links.sections, links.figures, links.images) == (6, 24, 24)
    assert {x for x in links.refs if not x.startswith("#")} == set(files)
    assert all(x[1:] in links.ids for x in links.refs if x.startswith("#"))
    assert all(escape(a["prompt"]) in page for a in ART)
    assert all(row["result"] not in page and all(t not in page for t in row["effects"])
               for row in json.loads((BASE / "mile21.json").read_text(encoding="utf-8")))
    with ZipFile(OUTPUT, "w") as z:
        z.writestr("index.html", page.encode("utf-8"), compress_type=ZIP_DEFLATED)
        for name, path in files.items():
            z.write(path, name, compress_type=ZIP_STORED if name != MANIFEST.name else ZIP_DEFLATED)
    with ZipFile(OUTPUT) as z:
        assert len(z.namelist()) == 50 and z.testzip() is None
        assert z.read("index.html").decode("utf-8") == page
        for name, path in files.items():
            assert sha256(z.read(name)).digest() == sha256(path.read_bytes()).digest()
    print(f"Checked {OUTPUT} · {OUTPUT.stat().st_size:,} bytes · 50 entries · 24 PNG/JPEG pairs")


if __name__ == "__main__":
    build()
