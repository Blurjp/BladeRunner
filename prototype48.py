"""Assemble game frames without retouching. See survey48.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('dusk','Before the first shift','North Apron'),
    ('bay','Route 07','Crew coach'),
    ('cabin','Standing room','Aboard'),
    ('side','The service road','Salt Bend'),
    ('rear','The recovery eye','Gate 4'),
    ('works','Arrivals','Dispatch'),
    ('desk','Night watch','Radio desk'),
    ('gate','The overlook','Outer wall'),
    ('hangar','The recovery cradle','Hangar 2'),
    ('yard','The return road','Bay 07')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Salt Bend')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>Development preview &nbsp; / &nbsp; 048</span></header>
<section><h1>Salt Bend</h1><div class="route">First coach<i></i>North Apron</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('survey48.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; Prototype scene captures</span><span>Separate from the V47 release</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet48.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Salt_Bend_Prototype.jpg',full_page=True,quality=90)
    b.close()
