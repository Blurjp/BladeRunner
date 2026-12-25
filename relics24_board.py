"""Lay out direct WebGL inspection captures after running relics24_export.py."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp').resolve()
names=['Tide clock','Mess tin','Ticket punch','Fare meter','Medicine cooler','Pulse cuff','Freight reader','Transit recorder','Singing bird','Instant camera','Star sextant','Rescue beacon']
tokens=bool(os.getenv("TOKENS24"))
kind="token24" if tokens else "prop24"
base="tokens24" if tokens else "relics24"
if tokens:
    names=["Nell’s thimble","Scarlet scarf","White feather","Tunnel seeds","Greenhouse key","Folded star","Yellow helmet","Enamel bowl","Bouquet","Room key","Gold visor","Flight gloves"]
areas=['Low Bell','Cinder Loop','St. Alden','Nine Locks','Hotel Lucent','Dawn Array']
html="""<!doctype html><html lang=en><meta charset=utf-8>
<style>
*{box-sizing:border-box}body,h1,figure,p{margin:0}
body{background:#071317;color:#fbe8c7;padding:44px 48px 38px;width:1872px}
header,figcaption,footer{display:flex;justify-content:space-between;align-items:center}
header,footer,b,small{font:500 17px/1.5 monospace;color:#90c9c8;letter-spacing:.12em;text-transform:uppercase}
header{border-bottom:1px solid #25424a;padding-bottom:21px}
header strong{font:bold 23px Arial,sans-serif;letter-spacing:.16em;color:#ffbc87}
h1{font:normal 83px/1.2 Georgia,serif;letter-spacing:-.04em;padding:29px 0}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:19px 16px}
figure{border-top:1px solid #365356}figure img{width:100%;display:block}
figcaption{padding:14px 0 3px;gap:13px;font:26px Georgia,serif}
figcaption span{flex:1}b{color:#ffa275}small{font-size:13px}
footer{margin-top:24px;padding-top:20px;border-top:1px solid #365356}
</style><body>
<header><strong>The Ebb Line</strong><span>V24 &nbsp; / &nbsp; The Borrowed Hour</span><span>South Port &nbsp; / &nbsp; Archive</span></header>
<h1>Objects of interest</h1><main>"""
if tokens:
    html=html.replace("Objects of interest","Hand deliveries")
for n,txt in enumerate(names):
    view=0 if n==3 and not tokens else 1
    frame=(folder/f'{kind}_{view}_{n:02d}.jpg').as_uri()
    html+=f'<figure><img src="{frame}"><figcaption><b>{n+1:02d}</b><span>{txt}</span><small>{areas[n//2]}</small></figcaption></figure>'
html+='</main><footer><span>12 articulated models</span><span>Rendered from the exported GLB files &nbsp; / &nbsp; WebGL 2</span></footer></body></html>'
page_file=folder/f'{base}_board.html'
page_file.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1872,'height':1100})
    p.goto(page_file.as_uri())
    assert p.evaluate('Promise.all(Array.from(document.images,m=>m.decode())).then(()=>document.images.length)')==12
    p.screenshot(path=folder/f'{base}_contact.jpg',quality=96,full_page=True)
    b.close()
