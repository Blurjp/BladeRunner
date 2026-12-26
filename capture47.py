"""Assemble game frames without retouching. See review47.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('card','The first coach','Bay 2'),
    ('walk','A light under the awning','Station Six'),
    ('bench','The dry end','Lou Mercer'),
    ('wind','Seven jewels','Peregrine'),
    ('hand','Five-minute steps','Alarm hand'),
    ('tap','A private signal','Bay 2'),
    ('talk','On the bench','South Port'),
    ('coach','North Apron','Route 07')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','The Standby Seat')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 047</span></header>
<section><h1>The Standby Seat</h1><div class="route">Station Six<i></i>Bay 2</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('bay47.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; K &nbsp; 7 &nbsp; G &nbsp; E</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet47.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/The_Standby_Seat_V47.jpg',full_page=True,quality=90)
    b.close()
