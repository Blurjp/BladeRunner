"""After CAP in review27.py, publish a proof of the WebGL views."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1780,'height':1200})
    p.goto(Path('board27.html').resolve().as_uri())
    assert p.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==10
    p.screenshot(path=os.getenv('BOARD27','docs/Rain_Check_V27.jpg'),quality=96,full_page=True)
    b.close()
