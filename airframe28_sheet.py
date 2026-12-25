"""Typeset the nine Cycles previews as one English field guide."""
from pathlib import Path
import argparse, json, tempfile, os
from playwright.sync_api import sync_playwright
cli=argparse.ArgumentParser()
cli.add_argument('--images',default='/tmp/air28/final')
cli.add_argument('--manifest',default='/tmp/air28/fleet.json')
cli.add_argument('--output',default='/tmp/air28/Flight_Deck_V28.jpg')
args=cli.parse_args()
craft=json.loads(Path(args.manifest).read_text())
head="""<!doctype html><html lang="en"><meta charset="utf-8">
<title>The Ebb Line · Flight Deck</title>
<style>
*{box-sizing:border-box;margin:0}
body{width:2270px;background:#0a141b;color:#f6e9d1;font:24px/1.35 Arial,sans-serif;padding:39px 49px}
header,footer,section,figcaption,aside{display:flex;align-items:center;justify-content:space-between}
header,footer,small,b,aside{font:500 18px/1.35 monospace;text-transform:uppercase;letter-spacing:.12em}
header,footer,small{color:#95c5c7}
header strong{font:700 24px Arial,sans-serif;letter-spacing:.2em;color:#ffb473}
header{border-bottom:1px solid #426166;padding-bottom:24px}
section{padding:30px 0 33px}
h1{font:normal 100px/1 Georgia,serif;letter-spacing:-.046em}
section p{font:26px/1.36 Georgia,serif;color:#cadfe3;padding-left:35px;border-left:1px solid #49656a}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 21px}
figure{position:relative}
img{width:710px;aspect-ratio:1.6;display:block;object-fit:cover;background:#111}
figcaption{padding:15px 3px 21px 0;gap:18px}
figcaption span{font:normal 34px Georgia,serif;letter-spacing:-.015em}
figcaption p{flex:1;font:21px Arial,sans-serif;color:#d5e0de;border-left:1px solid #506068;padding-left:18px}
b{color:#ffa061}
aside{color:#edf8fd;background:#071219c9;position:absolute;top:17px;left:17px;padding:8px 13px;gap:13px;font-size:16px}
aside i{width:8px;height:8px;background:#ffb16a}
footer{margin-top:12px;padding-top:22px;border-top:1px solid #426166}
</style><body><header><strong>The Ebb Line</strong><span>High Water &nbsp; / &nbsp; Hangar log</span><span>V28 &nbsp; · &nbsp; Exterior models</span></header>
<section><h1>Flight Deck</h1><p>Nine aircraft in service over South Port.<br>Each bay shows the model used in flight.</p></section><main>"""
roles=['Rescue sedan','Air taxi','Postal airship','Aeroambulance','Turbine hauler','Luxury dirigible','Weather surveyor','Patrol helicopter','Rescue quadrotor']
for i,data in enumerate(craft):
    path=(Path(args.images)/('%02d.jpg'%i)).resolve()
    assert path.is_file()
    length=data['dimensions_m_LWH'][0]
    head+=f'<figure><img src="{path.as_uri()}"><aside><i></i>Bay {i+1:02d}</aside><figcaption><span>{data["name"]}</span><p>{roles[i]}</p><small>L &nbsp;{length:.2f} m</small></figcaption></figure>'
head+='</main><footer><span>Blender 4.3 &nbsp; / &nbsp; Cycles</span><span>Nine aircraft &nbsp; · &nbsp; 27 moving assemblies</span></footer></body></html>'
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    path=Path(tmp)/'guide.html';path.write_text(head)
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':2270,'height':1240})
    p.goto(path.as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==9
    assert p.evaluate('document.body.scrollWidth')==2270
    p.screenshot(path=args.output,full_page=True,quality=96)
    b.close()
