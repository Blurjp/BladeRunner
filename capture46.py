"""Assemble game frames without retouching. See review46.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('runway', 'On approach', 'Dispatch'),
    ('hull', 'Crosswind', 'Flight deck'),
    ('street', 'Overnight watch', 'Foundry Row'),
    ('port', 'The last stall', 'Lantern Market'),
    ('deck', 'At the controls', 'Nightjar'),
    ('lou', 'Lou Mercer', 'Dispatch'),
    ('spool', 'Two clocks', 'Training set'),
    ('sync', 'Compare the microphones', 'F03'),
    ('fog', 'Through the haze', 'Foundry Row'),
    ('rain', 'Light rain', 'Foundry Row'),
    ('invite', 'A reservation for one', 'The Night Register'),
    ('chair', 'Simon Holt', 'Copper Bank'),
    ('tin', 'The window booth', 'Lamplight'),
    ('lid', 'A handwritten label', 'Table Four'),
    ('receiver_26', 'Sixpence', 'The invitation'),
    ('eve', 'On the other side', 'Eve North'),
    ('tab', 'Tear along the line', 'Guest copy'),
    ('drawn', 'An answer in pencil', 'Table Four'),
    ('rail_32_1', 'Who pays?', 'The till'),
    ('station', 'The night line', 'Station Six'),
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Eleven Seconds')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 046</span></header>
<section><h1>Eleven Seconds</h1><div class="route">Dispatch<i></i>Lamplight</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/('tea45.'+name+'.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; K &nbsp; 6</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet46.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Eleven_Seconds_V46.jpg',full_page=True,quality=90)
    b.close()
