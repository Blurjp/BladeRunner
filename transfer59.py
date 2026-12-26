"""Confirm the map-only chapter can return progress to its parent save."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from outsideJourney59 import ticket

source = ticket()
root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-webgl"])
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "play/The_Outside_Room_V59.html").as_uri())
    assert page.locator("#fallback").is_visible()
    key = page.keyboard.press

    def load(name, data):
        page.locator("#upload").set_input_files({
            "name": name, "mimeType": "application/json", "buffer": data,
        })
        page.locator("#panel").get_by_text("Enter Bridge Street").wait_for()
        key("e")
        page.locator("#app.explore").wait_for()

    load("MorningDelivery.json", source)
    key("g")
    page.locator('#panel button[data-k="e"]').filter(has_text="Investigate").wait_for()
    key("e")
    key("e")
    assert page.locator("#app.speaking").count()
    key("Escape")
    with page.expect_download() as download:
        key("b")
    data = download.value.path().read_bytes()
    copy = json.loads(data)["west59"]
    prev = json.loads(source)["west58"]
    for field in ("p", "ride55", "night56", "show57", "delivery58"):
        assert copy[field] == prev[field], field
    assert copy["outside59"]["log"] == ["alley", "go"]
    key("l")
    load("Return.json", data)
    assert page.evaluate('JSON.parse(localStorage["ebb-outside59-1"]).outside59.log') == ["alley", "go"]
    key("g")
    page.locator('#panel button[data-k="e"]').filter(has_text="Resume").wait_for()
    key("e")
    assert page.locator("#app.speaking").count()
    assert not errors, errors
    browser.close()
    print("Map fallback · V58 import, V59 world export, coordinates, reimport and resume passed")
