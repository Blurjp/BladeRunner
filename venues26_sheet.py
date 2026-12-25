"""Typeset the six live WebGL previews as one English field guide."""
from pathlib import Path
import argparse, tempfile, os
from playwright.sync_api import sync_playwright
cli=argparse.ArgumentParser()
cli.add_argument('--images',default='/tmp/venues26')
cli.add_argument('--detail',action='store_true')
cli.add_argument('--output',default='/tmp/Stops_V26.jpg')
args=cli.parse_args()
craft=['Pier Six','Carillon','Glasshouse','Rooftop Kitchen','Juniper','The Meridian']
head="""<!doctype html><html lang="en"><meta charset="utf-8">
<title>The Ebb Line · The Window Seat</title>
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
</style><body><header><strong>The Ebb Line</strong><span>District 09 &nbsp; / &nbsp; South Port</span><span>V26 &nbsp; · &nbsp; Interiors</span></header>
<section><h1>The Window Seat</h1><p>An empty seat on a night train.<br>Six stops to trace a fare.</p></section><main>"""
roles=['Tailors','Fare office','Clinic','Night counter','Apartment','Cinema']
if args.detail:
    head=head.replace('The Window Seat','After hours').replace('An empty seat on a night train.<br>Six stops to trace a fare.','A closer look at the people’s city.<br>Six rooms at the end of a shift.')
for i,name in enumerate(craft):
    path=(Path(args.images)/('%02d_%d.jpg'%(i,1 if args.detail else 0))).resolve()
    assert path.is_file()
    route=['Coat rail','Clock tower','Baths','Soup line','Diving gear','Screen one'][i]
    instrument=['Sewing','Fares','Ward','Orders','Pressure','Projection'][i]
    head+=f'<figure><img src="{path.as_uri()}"><aside><i></i>Set {i+1:02d}</aside><figcaption><span>{name}</span><p>{roles[i]}</p><small>{instrument if args.detail else route}</small></figcaption></figure>'
head+='</main><footer><span>WebGL &nbsp; / &nbsp; Location studies</span><span>Characters and evidence appear in play</span></footer></body></html>'
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    path=Path(tmp)/'guide.html';path.write_text(head)
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1912,'height':1240})
    p.goto(path.as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==6
    assert p.evaluate('document.body.scrollWidth')==1912
    p.screenshot(path=args.output,full_page=True,quality=96)
    b.close()
