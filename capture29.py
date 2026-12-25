"""Build the release sheet from live framebuffer captures made by review29.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/tmp/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": 1832, "height": 800})
    page.goto(Path("board29.html").resolve().as_uri())
    assert page.evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=850)")
    page.screenshot(path="docs/South_Port_V29.jpg", full_page=True, quality=94)
    browser.close()
