"""Assemble game frames without retouching. See review50.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('lowerStreet','The lower bank','South Port'),
    ('bridge','At the footbridge','Tide House'),
    ('name','The sound man','Ellis Ward'),
    ('walk','Six doors','Night Berths'),
    ('three','Room tone','Radio repair'),
    ('window','The little window','Berth 03'),
    ('one','Another winter','Tailor'),
    ('button','An anchor','Berth 01'),
    ('garden','Salt tomatoes','Berth 02'),
    ('five','Hot bread','Berth 05'),
    ('six','Third watch','Berth 06'),
    ('tune','Two channels','Recorder')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Room Tone')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>The night shift &nbsp; / &nbsp; 050</span></header>
<section><h1>Room Tone</h1><div class="route">Lower Street<i></i>Night Berths</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('room50.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; K &nbsp; 9</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet50.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Room_Tone_V50.jpg',full_page=True,quality=90)
    b.close()
