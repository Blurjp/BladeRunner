"""Arrange actual WebGL captures without postprocessing the game frames."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

sheets=[
 [
  "The Short Count",
  "The_Short_Count_V32",
  "04 — 09",
  "Six locations &nbsp; · &nbsp; Eighteen objects &nbsp; · &nbsp; Six witnesses",
  [
   [
    "room.3.1.-218.-83.83.-3.1",
    "The Marlowe",
    "Casino"
   ],
   [
    "room.4.1.-218.-83.83.-3.1",
    "Precinct 12",
    "Police station"
   ],
   [
    "room.5.1.79.568.57.-14.1",
    "Pearl Heights",
    "Private residence"
   ],
   [
    "room.6.1.-218.-83.83.-3.1",
    "Rook House",
    "Gang headquarters"
   ],
   [
    "room.7.1.-115.596.79.-12.1",
    "Anchor Athletic",
    "Boxing gym"
   ],
   [
    "room.8.1.0.664.0.-13.1",
    "West Pier Foods",
    "Supermarket"
   ]
  ]
 ],
 [
  "Room Tone",
  "Room_Tone_V32",
  "01 — 03",
  "Three buildings &nbsp; · &nbsp; Nine objects &nbsp; · &nbsp; Two recordings",
  [
   [
    "air.0.1.0.112.124.10.0",
    "The Orison",
    "Nightglass"
   ],
   [
    "air.2.0.9.105.116.7.0",
    "Studio Nine",
    "Petrel 29"
   ],
   [
    "deck.0.1.0.103.0.4.2",
    "Rain on the canopy",
    "Pilot view"
   ],
   [
    "room.0.0.38.465.43.-8.1",
    "The Orison",
    "Bridal suite"
   ],
   [
    "room.1.1.30.459.41.-9.1",
    "St. Alden",
    "Voice rehabilitation"
   ],
   [
    "room.2.1.-35.394.49.-7.1",
    "Studio Nine",
    "Live room"
   ]
  ]
 ]
]
if __name__=='__main__':
    template=Path('board31.html').read_text().split('<body>')[0]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/tmp/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1832, "height": 800})
        for title,name,n,foot,frames in sheets:
            body=template.replace('The Fourth Wheel',title)+f"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; South Port</span><span>Night enquiries &nbsp; 032</span></header>
<section><h1>{title}</h1><div class="route">High Water <i></i> Locations &nbsp; {n}</div></section>
<main>"""
            for i,(src,location,scene) in enumerate(frames):
                num=f'{i+4:02}' if n.startswith('04') else ('ABC'[i] if i<3 else f'{i-2:02}')
                body+=f'<figure><img src="file:///tmp/{src}32.jpg"><figcaption><span><b>{num}</b>{location}</span><small>{scene}</small></figcaption></figure>'
            body+=f'</main><footer><span>South Port &nbsp; / &nbsp; In-game captures</span><span>{foot}</span></footer></body></html>'
            path=Path('/tmp/release_board32.html')
            path.write_text(body)
            page.goto(path.as_uri())
            assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)")
            page.screenshot(path=f"docs/{name}.jpg", full_page=True, quality=93)
        browser.close()
