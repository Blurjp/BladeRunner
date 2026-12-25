"""After SHOTS22=1 in review22.py, publish a proof of the WebGL views."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1680,'height':1200})
    p.goto(Path('board22.html').resolve().as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==6
    p.screenshot(path='/mnt/data/The_Last_Crossing_V22.jpg',quality=96,full_page=True)
    b.close()
