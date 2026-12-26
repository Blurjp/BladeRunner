"""Assemble game frames without retouching. See review44.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_ink.plane.38', 'Looking downriver', 'Nightjar'),
    ('_ink.snow.84', 'First snow', 'Foundry Row'),
    ('_ink.bazaar.36', 'All night counters', 'Lantern Market'),
    ('_ink.stall.38', 'Dusk Kitchen', 'Lantern Market'),
    ('_ink.west.35', 'F06 at street level', 'Foundry Row'),
    ('_ink.lift.28', 'Choose a stop', 'Glass lift'),
    ('_ink.i1210.34', 'Night shift', 'Guild Press'),
    ('_ink.s29.22', 'Alice Hartwell', 'Guild Press'),
    ('_ink.i1211.34', 'Level 01', 'Pilot Lounge'),
    ('_ink.s30.36', 'Morgan Brooks', 'Loft'),
    ('_ink.s31.24', 'Nora Fincham', 'Lens Clinic'),
    ('_ink.journal.28', 'Comparing accounts', 'Eli’s notes'),
    ('_ink.s35.27', 'Isaac Snow', 'Union Hall'),
    ('_ink.i1322.36', 'Level 02', 'Nursery'),
    ('_ink.s34.36', 'Esther Reed', 'Nursery'),
    ('_ink.fog.58', 'Harbour fog', 'Prism Heights'),
    ('_ink.s39.34', 'Mabel Frost', 'Night School'),
    ('_ink.i1382.31', 'Watching the river', 'Observatory'),
    ('_ink.phone.42', 'The public exchange', 'North Span'),
    ('_ink.ring.27', 'An incoming call', 'North Span')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','The Night Register')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 044</span></header>
<section><h1>The Night Register</h1><div class="route">Foundry Row<i></i>Prism Heights</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'44.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; K</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet44.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/The_Night_Register_V44.jpg',full_page=True,quality=92)
    b.close()
