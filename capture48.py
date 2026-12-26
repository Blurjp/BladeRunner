"""Assemble game frames without retouching. See review48.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('stop','First service','Station Six'),
    ('board','Bay 2','Route 07'),
    ('aisle','Make room','Crew coach'),
    ('tray','Two eggs for Tomas','Last Cup'),
    ('window','The missing fork','Mercy 31'),
    ('caught','What Eli remembers','Mika Frost'),
    ('marks','A pair of sockets','Salt Bend'),
    ('sweep','Along the flood wall','Wash gate'),
    ('lift','The rear step','Mobile clinic'),
    ('offer','A break in the rain','North Apron'),
    ('yard','Beyond the shelter','On foot'),
    ('dispatch','A second cord','Dispatch')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Salt Bend')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>First service &nbsp; / &nbsp; 048</span></header>
<section><h1>Salt Bend</h1><div class="route">Station Six<i></i>North Apron</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('salt48.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; K &nbsp; 8 &nbsp; G &nbsp; 8</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet48.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Salt_Bend_V48.jpg',full_page=True,quality=90)
    b.close()
