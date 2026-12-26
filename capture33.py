"""Arrange actual WebGL captures without postprocessing the game frames."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

sheets=[[
    "Return Address","Return_Address_V33","07",
    "Nightjar &nbsp; / &nbsp; West Pier",
    [
        ("air.0.80.353.167.-371.0.0.-10.38","Nightjar","South Port"),
        ("dock.1.91.169","The airlock","Petrel 29"),
        ("cab.1.40.23.1345.22.-10.1","Brass capsule","Mail bay"),
        ("_cab.1.113.36.681.3.-8.0","Boarding the ferry","Flight 07"),
        ("cab.1.68.-3.435.0.-12.1","Passenger lounge","In transit"),
        ("street.1.50.0.3610.0.-31.1","West Pier","Postal house"),
        ("flat.1.46.0.661.28.-13.1","Unit Seven","The letter hall"),
        ("flat.1.47.3.-161.-12.-9.1","Paper and carbon","The press"),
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
<header><span>The Ebb Line &nbsp; / &nbsp; South Port</span><span>Night post &nbsp; 033</span></header>
<section><h1>{title}</h1><div class="route">High Water <i></i> Flight &nbsp; {n}</div></section>
<main>"""
            for i,(src,location,scene) in enumerate(frames):
                num=f'{i+1:02}'
                body+=f'<figure><img src="file:///tmp/{src}33.jpg"><figcaption><span><b>{num}</b>{location}</span><small>{scene}</small></figcaption></figure>'
            body+=f'</main><footer><span>South Port &nbsp; / &nbsp; In-game captures</span><span>{foot}</span></footer></body></html>'
            path=Path('/tmp/release_board33.html')
            path.write_text(body)
            page.goto(path.as_uri())
            assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)")
            page.screenshot(path=f"docs/{name}.jpg", full_page=True, quality=93)
        browser.close()
