"""Arrange WebGL images captured from the game. No paint or image generation."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright

comparison=[
    ('fly.0.54.99.3.92','Afterglow','Free flight'),
    ('_deck.1.122','Piloting the mail route','Bridge'),
    ('face.1.0','Felix Dunn','Mail bay'),
    ('escort.1.643.47.2.81','Intercept','Night rain'),
]
incident=[
    ('_study.1.1.8.1.1','Head-on','Local strain'),
    ('study.0.2.27.1.0','Offset strike','Separation'),
    ('_study.1.3.42.2.1','Vertical descent','Recorder'),
    ('study.1.3.95.0.0','Secondary contact','South Port')
]
if '--list' in sys.argv:
    print(' '.join(row[0] for row in comparison+incident))
    sys.exit(0)
template=Path('board31.html').read_text().split('<body>')[0].replace('The Fourth Wheel','Aftershock')
def create(page,title,slug,route,rows,compare=False):
    html=template+f"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; High Water</span><span>Nightjar &nbsp; / &nbsp; 035</span></header>
<section><h1>{title}</h1><div class="route">South Port<i></i>{route}</div></section>
<main>"""
    for j,(name,label,place) in enumerate(rows):
        for release in ([34,35] if compare else [35]):
            tag=f'V{release}' if compare else f'{j+1:02}'
            path=Path('/tmp')/(name+str(release)+'.jpg')
            html+=f'<figure><img src="{path.as_uri()}"><figcaption><span><b>{tag}</b>{label}</span><small>{place}</small></figcaption></figure>'
    tail='Matched camera positions' if compare else 'Impact study &nbsp; / &nbsp; O &nbsp; 7'
    html+=f'</main><footer><span>WebGL &nbsp; / &nbsp; In-game captures</span><span>{tail}</span></footer></body></html>'
    path=Path('/tmp')/(slug+'.html')
    path.write_text(html)
    page.goto(path.as_uri())
    assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)")
    page.screenshot(path='docs/'+slug+'.jpg',full_page=True,quality=94)

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport=dict(width=1832,height=800))
    create(page,'The night route','Nightjar_V34_V35','V34 &nbsp; / &nbsp; V35',comparison,True)
    create(page,'Aftershock','Aftershock_V35','Emergency recorder',incident)
    b.close()
