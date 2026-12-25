"""Typeset the six live WebGL previews as one English field guide."""
from pathlib import Path
import argparse, tempfile, os
from playwright.sync_api import sync_playwright
cli=argparse.ArgumentParser()
cli.add_argument('--images',default='/tmp/shelter27')
cli.add_argument('--detail',action='store_true')
cli.add_argument('--output',default='/tmp/shelter27/Weather_Stops_V27.jpg')
args=cli.parse_args()
craft=['Pier Six','Carillon','Glasshouse','Rooftop','Juniper','Meridian']
head="""<!doctype html><html lang="en"><meta charset="utf-8">
<title>The Ebb Line · Rain Check</title>
<style>
*{box-sizing:border-box;margin:0}
body{width:1912px;background:#0a141b;color:#f6e9d1;font:24px/1.35 Arial,sans-serif;padding:39px 49px}
header,footer,section,figcaption,aside{display:flex;align-items:center;justify-content:space-between}
header,footer,small,b,aside{font:500 19px/1.35 monospace;text-transform:uppercase;letter-spacing:.12em}
header,footer,small{color:#95c5c7}
header strong{font:700 24px Arial,sans-serif;letter-spacing:.2em;color:#ffb473}
header{border-bottom:1px solid #426166;padding-bottom:24px}
section{padding:30px 0 33px}
h1{font:normal 100px/1 Georgia,serif;letter-spacing:-.046em}
section p{font:26px/1.36 Georgia,serif;color:#cadfe3;padding-left:35px;border-left:1px solid #49656a}
main{display:grid;grid-template-columns:1fr 1fr;gap:11px 22px}
figure{position:relative}
img{width:896px;aspect-ratio:16/9;display:block;object-fit:cover;background:#111}
figcaption{padding:15px 3px 21px 0;gap:24px}
figcaption span{font:normal 38px Georgia,serif;letter-spacing:-.015em}
figcaption p{flex:1;font:23px Arial,sans-serif;color:#d5e0de;border-left:1px solid #506068;padding-left:24px}
b{color:#ffa061}
aside{color:#edf8fd;background:#071219c9;position:absolute;top:17px;left:17px;padding:8px 13px;gap:13px;font-size:16px}
aside i{width:8px;height:8px;background:#ffb16a}
footer{margin-top:12px;padding-top:22px;border-top:1px solid #426166}
</style><body><header><strong>The Ebb Line</strong><span>District 09 &nbsp; / &nbsp; South Port</span><span>V27 &nbsp; · &nbsp; Weather stops</span></header>
<section><h1>Rain Check</h1><p>A gauge on the left. A line to dispatch on the right.<br>Six stops on the Carillon night service.</p></section><main>"""
roles=['Marine stacks','Bell pipes','Glazed canopy','Extractor vents','Lifeboat ribs','Marquee']
if args.detail:head=head.replace('</style>','aside{display:none}</style>')
for i,name in enumerate(craft):
    k=(3,2,1,3,2,1)[i] if args.detail else 0
    path=(Path(args.images)/('%02d_%d.jpg'%(i,k))).resolve()
    assert path.is_file()
    route=['Last ferry','High water','Good air','Stay late','Come home','One show'][i]
    label=['Shell','Gauge','Call box','Shelter'][k] if args.detail else roles[i]
    head+=f'<figure><img src="{path.as_uri()}"><aside><i></i>Stop {i+1:02d}</aside><figcaption><span>{name}</span><p>{label}</p><small>{route}</small></figcaption></figure>'
head+='</main><footer><span>WebGL &nbsp; / &nbsp; District studies</span><span>Weather stations &nbsp; / &nbsp; Service N9</span></footer></body></html>'
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    path=Path(tmp)/'guide.html';path.write_text(head)
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1912,'height':1240})
    p.goto(path.as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==6
    assert p.evaluate('document.body.scrollWidth')==1912
    p.screenshot(path=args.output,full_page=True,quality=96)
    b.close()
