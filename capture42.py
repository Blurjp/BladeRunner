"""Assemble game frames without retouching. See review42.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_tide.pier.37', 'Nightjar 07', 'Saltworks'),
    ('_tide.ramp.35', 'The boarding ramp', 'Nightjar'),
    ('_tide.walk.32', 'Down the aisle', 'Passenger cabin'),
    ('_tide.seat.35', 'At the controls', 'Flight deck'),
    ('_tide.cockpit.31', 'Past the cranes', 'Saltworks'),
    ('_tide.chase.35', 'Four lift fans', 'Nightjar'),
    ('_tide.air.33', 'Along the river', 'The Arcade'),
    ('_tide.leave.32', 'Back on foot', 'Nightjar'),
    ('_tide.red.32', 'The last ferry', 'Signal House'),
    ('_tide.i12.33', 'Table for two', 'Low Tide'),
    ('_tide.s15.39', 'Hugo Marsh', 'Union Cold'),
    ('_tide.c16.32', 'The tide gauge', 'Flood Office'),
    ('_tide.i17.38', 'Votive keys', 'Saint Elmo'),
    ('_tide.s17.36', 'Della Price', 'Saint Elmo'),
    ('_tide.train.124', 'To Highgarden', 'River Line'),
    ('_tide.arcade.37', 'On foot', 'The Arcade'),
    ('_tide.s19.33', 'Nina Cole', 'Eden Pharmacy'),
    ('_tide.i21.34', 'The grow lamps', 'Winterglass'),
    ('_tide.i22.36', 'The last survey', 'Vale Museum'),
    ('_tide.s23.34', 'Malcolm Reed', 'Sun Court')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Above the Mark')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 042</span></header>
<section><h1>Above the Mark</h1><div class="route">Saltworks<i></i>Highgarden</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'42.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; B</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet42.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Above_the_Mark_V42.jpg',full_page=True,quality=92)
    b.close()
