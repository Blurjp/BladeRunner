"""Arrange actual WebGL captures without postprocessing the game frames."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

sheets=[[
    "Dead Letter","Dead_Letter_V34","07",
    "Nightjar &nbsp; / &nbsp; South Port",
    [
        ("fly.0.54.99.3.92","Nightjar","Free flight"),
        ("_deck.1.122","Bridge view","Manual flight"),
        ("_pursuit.1.114.0.0.100","Target lock","Kestrel"),
        ("escort.1.643.47.2.81","Harrier escort","South Port"),
        ("face.1.0","Felix Dunn","Night post"),
        ("_fight.1.74.14","Hold the bridge","Passenger deck"),
        ("strike.1.62.19","Tower strike","Hull separation"),
        ("_drop.1.38.26","Emergency recorder","Ground impact"),
    ]
]]

# Run the equivalent CAP command before creating the sheet.
if __name__ == "__main__":
    import sys
    if "--list" in sys.argv:
        print(" ".join(i[0] for i in sheets[0][-1]))
        sys.exit(0)

    template=Path('board31.html').read_text().split('<body>')[0]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/tmp/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1832, "height": 800})
        for title,name,n,foot,frames in sheets:
            body=template.replace('The Fourth Wheel',title)+f"""<body>
<header><span>The Ebb Line &nbsp; / &nbsp; South Port</span><span>Flight log &nbsp; 034</span></header>
<section><h1>{title}</h1><div class="route">High Water <i></i> Flight &nbsp; {n}</div></section>
<main>"""
            for i,(src,location,scene) in enumerate(frames):
                num=f'{i+1:02}'
                body+=f'<figure><img src="file:///tmp/{src}34.jpg"><figcaption><span><b>{num}</b>{location}</span><small>{scene}</small></figcaption></figure>'
            body+=f'</main><footer><span>South Port &nbsp; / &nbsp; In-game captures</span><span>{foot}</span></footer></body></html>'
            path=Path('/tmp/release_board34.html')
            path.write_text(body)
            page.goto(path.as_uri())
            assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)")
            page.screenshot(path=f"docs/{name}.jpg", full_page=True, quality=93)
        browser.close()
