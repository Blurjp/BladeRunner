"""Assemble game frames without retouching. See review43.py for inputs."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

shots=[
    ('_dawn.fly.31', 'Above the city', 'Nightjar'),
    ('_dawn.night.32', 'Between the towers', 'Nightjar'),
    ('_dawn.chart.33', 'Pick a landing site', 'Bellweather'),
    ('_dawn.walk.31', 'In flight', 'Passenger cabin'),
    ('_dawn.rooftop.31', 'On the roof', 'Aeropost'),
    ('_dawn.lift.25', 'Down to the street', 'Aeropost'),
    ('_dawn.bell.36', 'Morning shift', 'Bellweather'),
    ('_dawn.s25.32', 'Felix Dunn', 'Aeropost'),
    ('_dawn.i24.30', 'The steam room', 'Ember Baths'),
    ('_dawn.s24.35', 'Maren Locke', 'Ember Baths'),
    ('_dawn.i26.32', 'Two Coats', 'Daybreak Laundry'),
    ('_dawn.c26.33', 'One claim number', 'Daybreak Laundry'),
    ('_dawn.train.145', 'To Meridian', 'River Line'),
    ('_dawn.pad.33', 'Street landing', 'Meridian'),
    ('_dawn.copper.38', 'Across the bridge', 'Copper Bank'),
    ('_dawn.glass.39', 'The east side', 'Glass Bank'),
    ('_dawn.s31.35', 'Lydia Rowe', 'Kite Clinic'),
    ('_dawn.i32.33', 'Last orders', 'Hourglass Bar'),
    ('_dawn.i33.33', 'Five city clocks', 'Dawn Bureau'),
    ('_dawn.s33.36', 'Clara Hayes', 'Dawn Bureau')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in shots))
    sys.exit(0)
head=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Second Sunrise')
html=head+"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>South Port &nbsp; / &nbsp; 043</span></header>
<section><h1>Second Sunrise</h1><div class="route">Bellweather<i></i>Meridian</div></section>
<main>"""
for j,(name,label,location) in enumerate(shots):
    src=(Path('/tmp')/(name+'43.jpg')).as_uri()
    html+=f'<figure><img src="{src}"><figcaption><span><b>{j+1:02d}</b>{label}</span><small>{location}</small></figcaption></figure>'
html+='</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>High Water &nbsp; · &nbsp; O &nbsp; 0 &nbsp; B</span></footer></body></html>'
path=Path('/tmp/Concourse_sheet43.html')
path.write_text(html)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport=dict(width=1832,height=880))
    p.goto(path.as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)')
    p.screenshot(path='docs/Second_Sunrise_V43.jpg',full_page=True,quality=92)
    b.close()
