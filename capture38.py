"""Assemble game frames without retouching. See review38.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_seam.cold.18','Before the last ferry','Station Six'),
    ('_seam.open.68','Eve on the line','The handwheel'),
    ('_seam.plain.61','Nina Cole','Night triage'),
    ('_seam.remember.53','Ada Finch','Records clerk'),
    ('_seam.case.15','The winter coat','Inspection'),
    ('_seam.case.30.0.2','Laundry ink','Blue lamp'),
    ('_seam.case.20.1.1','Room to grow','Low amber'),
    ('_seam.case.22.2.0','Brass key','White light')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Room to Grow')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 038</span></header>
<section><h1>Room to Grow</h1><div class="route">South Port<i></i>Station Six</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'38.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>0{j+1}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0</span></footer></body></html>'
path=Path('/tmp/Counter_sheet38.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Room_to_Grow_V38.jpg',full_page=True,quality=92)
    b.close()
