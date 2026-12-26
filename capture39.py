"""Assemble game frames without retouching. See review39.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_half.front.55','The alterations counter','Station Six'),
    ('_half.wide.68','The night hall','South Port'),
    ('_half.nina.48','Nina Cole','Lost property'),
    ('_half.ada.72','Ada Finch','The old key'),
    ('_half.glove.31','Three feet of yarn','Locker 4B'),
    ('_half.phone.36','Graham Pike','Night line'),
    ('_half.punch.50','The brass wheels','Ticket office'),
    ('_half.post.50','Night post','Carillon Line')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Half Fare')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 039</span></header>
<section><h1>Half Fare</h1><div class="route">South Port<i></i>Station Six</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'39.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>0{j+1}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet39.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Half_Fare_V39.jpg',full_page=True,quality=92)
    b.close()
