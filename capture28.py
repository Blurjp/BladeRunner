"""Lay out the reference and gameplay pairs captured by review28.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':1760,'height':1024})
    p.goto(Path('board28.html').resolve().as_uri())
    assert p.evaluate('Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)')
    p.screenshot(path='docs/Skyline_V28.jpg',full_page=True,quality=94)
    b.close()
