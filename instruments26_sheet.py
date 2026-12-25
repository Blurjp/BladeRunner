"""Build a two-row preview of the standalone WebGL checks."""
import os,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/instruments26').resolve()
out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/Machines_V26.jpg').resolve()
items=[
    ('Pier Six','Running stitch','Flywheel and cuff feed'),
    ('Carillon','Companion press','Twin fare carriage'),
    ('Glasshouse','Portable monitor','Chart and pulse trace'),
    ('Rooftop Kitchen','Night orders','Printer and service bell'),
    ('Juniper','Pressure rig','Gauge pair and hatch'),
    ('Meridian','Interval projector','Spools and lens barrel')]
s="""<!doctype html><meta charset="utf-8"><title>Working machines</title>
<style>
*{box-sizing:border-box;margin:0}
body{background:#07181f;color:#efe3c8;padding:40px 48px 35px}
header,section,footer,figcaption{display:flex;justify-content:space-between;align-items:center}
header,footer{color:#82d3cc;font:17px monospace;letter-spacing:.19em;text-transform:uppercase}
header{border-bottom:1px solid #357076;padding-bottom:20px}
h1{font:normal 88px/1.26 Georgia,serif;letter-spacing:-.05em}
section{padding:20px 0 27px}section p{font:27px/1.28 Georgia,serif;color:#f0bf85}
main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:22px;row-gap:30px}
figure img{display:block;width:100%;border-bottom:2px solid #ce895d}
figcaption{padding-top:16px;color:#82d3cc;font:17px monospace;letter-spacing:.08em;text-transform:uppercase}
figcaption b{font-weight:normal;color:#ffbe7f}
h2{font:normal 37px/1.28 Georgia,serif;padding-top:7px;letter-spacing:-.018em}
figure p{font:21px/1.4 system-ui;color:#b0caca}
footer{margin-top:32px;border-top:1px solid #357076;padding-top:23px}
</style>
<header><span>The Ebb Line</span><span>The Window Seat</span><span>V26 &nbsp; / &nbsp; WebGL</span></header>
<section><h1>Working machines</h1><p>Three brass wheels.<br>One memory at each stop.</p></section><main>"""
for j,(place,title,motion) in enumerate(items):
    img=(root/f'{j:02d}_1.jpg').as_uri()
    s+=f'<figure><img src="{img}"><figcaption><b>0{j+1} &nbsp; / &nbsp; {place}</b><span>South Port</span></figcaption><h2>{title}</h2><p>{motion}</p></figure>'
s+='</main><footer><span>Workshop &nbsp; / &nbsp; 06 objects</span><span>Display settings for review</span></footer>'
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    html=Path(td)/'gallery.html'
    html.write_text(s)
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1860,'height':1200})
    p.goto(html.as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==6
    p.screenshot(path=str(out),quality=96,full_page=True)
    b.close()
