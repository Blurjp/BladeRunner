"""Assemble game frames without retouching. See review37.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_relief.public.47','Nina Cole','The call'),
    ('_relief.fsoft.54','Felix Dunn','Mail bay'),
    ('_relief.ftoken.21','Nine dents','Brass pin'),
    ('_relief.lsoft.55','Lena Ortiz','Signal desk'),
    ('_relief.rsoft.67','Rosa Lane','Bridge'),
    ('_relief.cross.43','The missing seconds','Kitchen tape')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','The Relief')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>Nightjar &nbsp; / &nbsp; 037</span></header>
<section><h1>The Relief</h1><div class="route">South Port<i></i>Night shift</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'37.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>0{j+1}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 9</span></footer></body></html>'
path=Path('/tmp/Relief_sheet37.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/The_Relief_V37.jpg',full_page=True,quality=92)
    b.close()
