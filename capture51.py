"""Assemble game frames without retouching. See review51.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('lock','Last Lock','South Port'),
    ('meet','Iris Ward','Aft rail'),
    ('bend','A boat of our own','Wren'),
    ('console','Engine orders','Wheelhouse'),
    ('secret','Something private','Under way'),
    ('snow','Snow on the span','Middle reach'),
    ('squall','A change of weather','West channel'),
    ('landing','End of the line','West Pier'),
    ('bed','Ward Seven','Bed 07'),
    ('button','A brass button','Coat pocket'),
    ('stamp','Two time cards','Night watch'),
    ('table','The house rules','Visiting hours')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Change of Watch')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>The west crossing &nbsp; / &nbsp; 051</span></header>
<section><h1>Change of Watch</h1><div class="route">Last Lock<i></i>West Pier</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('watch51.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; Standalone game captures</span><span>Wren &nbsp; · &nbsp; 3 &nbsp; E</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet51.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Change_of_Watch_V51.jpg',full_page=True,quality=90)
    b.close()
