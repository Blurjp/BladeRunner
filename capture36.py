"""Assemble game frames without retouching. See review36.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('fly.1.54.99.3.92','Nightjar over South Port','Free flight'),
    ('_deck.1.122','Behind the glass','Bridge'),
    ('_study.1.5.182.3.0','Two seconds after impact','East wall'),
    ('_bell.1.55.0','Finch 09','Approach'),
    ('face.1.0','Felix Dunn','Mail bay'),
    ('_bell.1.92.0.154','The call box','A voice on the line')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','The Ninth Bell')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>Nightjar &nbsp; / &nbsp; 036</span></header>
<section><h1>The Ninth Bell</h1><div class="route">South Port<i></i>The Orison</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'36.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>0{j+1}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 8</span></footer></body></html>'
path=Path('/tmp/Ninth_Bell_sheet36.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/The_Ninth_Bell_V36.jpg',full_page=True,quality=92)
    b.close()
