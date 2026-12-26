"""Assemble game frames without retouching. See review40.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_court.street.35','Through the gate','Station Six'),
    ('_court.wide.33','Across the street','Lantern Court'),
    ('_court.diner.35','A light in the window','Last Cup'),
    ('_court.mika.45','Mika Frost','Last Cup'),
    ('_court.tomas.45','Tomas Vega','Bellwether Clinic'),
    ('_court.print.32','The reflection','Lightwell'),
    ('_court.dev.34','Dev Mercer','Mercer Radio'),
    ('_court.tape.34','An open microphone','Mercer Radio'),
    ('_court.key.24','The kitchen table','Tide House'),
    ('_court.inspect.39','Desmond Pike','Union Hall'),
    ('_court.post.44','Three lamps','Ferry Walk'),
    ('_court.bus.195','Low approach','Ferry Walk')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Request Stop')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 040</span></header>
<section><h1>Request Stop</h1><div class="route">South Port<i></i>Lantern Court</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'40.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; X</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet40.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Request_Stop_V40.jpg',full_page=True,quality=92)
    b.close()
