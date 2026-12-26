"""Assemble game frames without retouching. See review49.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('meet','Before the second shift','Mika Frost'),
    ('takePlate','The red cross','North Apron'),
    ('lift','Below the quay','Freight lift'),
    ('key','The old key','Tide House'),
    ('plan','Her side of the door','Mika Frost'),
    ('street','The waterfront','Lower Street'),
    ('hem','A loose thread','Linen Exchange'),
    ('stain','The first colour','Wash trough'),
    ('spout','Under the tap','Pump room'),
    ('walk','Pressure test','Mercy return'),
    ('join','Knock first','Night kitchen'),
    ('welcome','An extra place','June Bell')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','The Clean Plate')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>Lower Street &nbsp; / &nbsp; 049</span></header>
<section><h1>The Clean Plate</h1><div class="route">North Apron<i></i>Tide House</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('plate49.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; K &nbsp; 8 &nbsp; G &nbsp; 8</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet49.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/The_Clean_Plate_V49.jpg',full_page=True,quality=90)
    b.close()
