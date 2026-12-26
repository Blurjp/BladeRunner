"""Assemble game frames without retouching. See review41.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_river.cross.34','Crosswind Bridge','Ferry Walk'),
    ('_river.crown.36','The late set','Crown Market'),
    ('_river.s0.35','Rafi Hale','Mercy General'),
    ('_river.s2.34','Warranty cuff','Glasshouse'),
    ('_river.s1.37','Andre Hill','Red Finch'),
    ('_river.s4.39','Guest key','Crown Grand'),
    ('_river.s5.39','Leila West','West Precinct'),
    ('_river.s3.36','Basil Moore','Parcel Nine'),
    ('_river.rail.32','Car 38','Crown Market'),
    ('_river.train.130','Between stops','River Line'),
    ('_river.skyline.32','Skyline 8','Northlight'),
    ('_river.s6.39','Pia Reyes','Moonrise'),
    ('_river.casino.40','High stakes','Northlight'),
    ('_river.s7.33','Clock chip','Blue Hour'),
    ('_river.s9.34','Inez Ward','Northlight News'),
    ('_river.s10.35','Master reel','The Assembly'),
    ('_river.bridge.34','The Narrows','Crown Market'),
    ('_river.orbit.39','Over the canal','Nightjar')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Borrowed Names')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 041</span></header>
<section><h1>Borrowed Names</h1><div class="route">South Port<i></i>Northlight</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'41.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; Y</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet41.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Borrowed_Names_V41.jpg',full_page=True,quality=92)
    b.close()
