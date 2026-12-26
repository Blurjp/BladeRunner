"""Run after packing Wren59.html. Only the browser clock and draw stride
are accelerated. Set CLOCK57=1 DRAW_STRIDE57=1 for real-time rendering.
FULL59=1 continues from the outside pane, transfers to the hotel lift
through the yard, then completes the chapter and verifies the export.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

from crownJourney57 import probe


ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-west-59-e1'))"


def ticket():
    # Start the approach in Node with the original walking controller.
    # The browser resumes on the Merrow footbridge and crosses
    # the seam itself. No pose or choices are set through page scripts.
    source = """
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history59} from './fare59.mjs'
    import {readCase54,actCase54,tickCase54} from './case54.mjs'
    import {arc59} from './outside59.mjs'
    const {w,q,play}=tour54()
    for(const id of play)if(id==='atgraft'&&w.pool54?.done)break
    const {ride55,night56,show57,delivery58}=history59(0,history55(w))
    Object.assign(w,{ride55,night56,show57,delivery58})
    if(!actCase54(w,q,'x'))throw Error('Missing Crown route')
    for(let i=0;i<1200&&q.walk&&w.p.x<1518.50;i++)tickCase54(w,q,.08)
    if(w.p.x<1518.50||w.p.x>1519.07)throw Error('Invalid approach')
    const file={west58:w}
    const check=readCase54(file)
    if(!check||check.outside59||arc59(check)?.targets[0]!=='alley')
      throw Error('Invalid Morning Delivery fixture')
    console.log(JSON.stringify(file))
    """
    return subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=ROOT)


def journey(browser, payload):
    errors = []
    page = browser.new_page(viewport={"width": 960, "height": 540}, device_scale_factor=.5)
    page.set_default_timeout(120_000)

    def fault(message):
        errors.append(message)
        print("Browser error", message[:1500], flush=True)

    page.on("pageerror", lambda exc: fault(exc.stack or str(exc)))
    page.on("console", lambda message: fault(message.text) if message.type == "error" else None)
    page.on("crash", lambda _: fault("Chromium page crashed"))
    page.add_init_script(probe())
    key = page.keyboard.press
    footer = page.locator("#ui footer")

    def state():
        w = page.evaluate(SAVE)
        assert w and not errors, errors
        return w

    def control(k, label):
        print("Waiting for", k, label, flush=True)
        page.locator(f'#ui button[data-key="{k}"]').filter(has_text=label).first.wait_for()
        assert not errors, errors

    def frame(label):
        page.evaluate("window.__crown.pending=true")
        page.wait_for_function("!window.__crown.pending", polling=100)
        sample = page.evaluate("window.__crown")
        assert not errors and not sample["errors"], errors or sample["errors"]
        assert sample["frame"]["colors"] > 16, sample
        print(label, sample["frame"], flush=True)

    def visit(k, place, title):
        key(k)
        control("e", "Investigate")
        page.locator("#ui h2").filter(has_text=title).first.wait_for()
        key("e")
        w = state()
        assert w["talk"] and w["inShow57"] and w["outside59"]["log"][-1] == place
        frame(place)

    def advance(samples=None, until=None):
        for _ in range(60):
            w = state()
            if not w["talk"]:
                assert "inShow57" not in w
                return
            caption = footer.locator("p").inner_text()
            if until and until in caption:
                return
            for word, label in (samples or {}).copy().items():
                if word in caption:
                    frame(label)
                    samples.pop(word)
            buttons = footer.locator("button")
            assert footer.locator("p").inner_text().strip() and buttons.count()
            k = buttons.first.get_attribute("data-key")
            assert k in ("1", "e")
            key(k)
            assert len(state()["outside59"]["log"]) == len(w["outside59"]["log"]) + 1
        raise AssertionError("Scene did not end")

    print("Opening Wren59.html with a Morning Delivery save", flush=True)
    page.goto((ROOT / "Wren59.html").as_uri())
    control("o", "Import save")
    page.locator("#import").set_input_files({
        "name": "MorningDelivery.json", "mimeType": "application/json", "buffer": payload,
    })
    control("e", "Continue at Orchard Rise")
    key("e")
    for name in ("delivery58", "show57", "night56", "ride55"):
        assert state()[name] == json.loads(payload)["west58"][name], name
    control("g", "Ash Lane")
    visit("g", "alley", "Ash Lane")
    advance()
    assert "wait" in state()["outside59"]["log"]
    control("g", "Bicycle shed")
    visit("g", "shed", "Bicycle shed")
    samples = {"There. Hear it?": "Finn", "a tiny click": "Reflector", "brass band": "Ring"}
    advance(samples)
    assert not samples, samples
    assert "cover" in state()["outside59"]["log"]
    control("g", "Laundry bell")
    control("j", "Outside 206")

    def ride(floor, label):
        key("g")
        control(str(7+floor), label)
        # The landing UI changes immediately. Wren writes walking and
        # lift progress on its independent periodic autosave timer.
        page.wait_for_function("() => {const {x,z} = " + SAVE +
                               ".p; return Math.abs(x-1534.1)<.1 && Math.abs(z+58.75)<.1}")
        key(str(7+floor))
        frame("Window cradle")
        control("7", "Yard")
        page.wait_for_function("f => " + SAVE + ".p.level56 === f", arg=floor)
        assert not state().get("car56")
        control("g", label)

    ride(1, "Laundry bell")
    visit("g", "bell", "Laundry bell")
    advance(until="Which lamp comes first?")
    control("1", "Amber")
    control("2", "Red")
    control("3", "Green")
    # Release one catch and make a mistake. The replay must retain the
    # partial solution, the signal and the promise made in the shed.
    key("2")
    key("3")
    assert "earlier catches" in footer.locator("p").inner_text()
    key("e")
    key("z")
    checkpoint = state()
    assert checkpoint["outside59"]["log"][-3:] == ["red", "green", "go"]
    frame("Laundry signal after a mistake")
    caption = footer.locator("p").inner_text()
    key("Escape")
    control("e", "Resume")
    assert "inShow57" not in state()
    key("e")
    assert footer.locator("p").inner_text() == caption
    with page.expect_download() as download:
        key("p")
    exported = json.loads(download.value.path().read_bytes())["west59"]
    assert exported["outside59"] == checkpoint["outside59"]
    key("l")
    page.reload()
    control("e", "Resume")
    key("e")
    for name in ("outside59", "delivery58", "show57", "inShow57", "p", "weather", "night56", "ride55"):
        assert state()[name] == checkpoint[name], name
    assert footer.locator("p").inner_text() == caption
    frame("Laundry after reload")
    control("1", "Amber")
    key("1")
    control("3", "Green")
    key("3")
    assert state()["outside59"]["log"][-2:] == ["amber", "green"]
    frame("Cable open")
    advance()
    control("g", "Outside 206")
    ride(2, "Outside 206")
    key("g")
    control("e", "Investigate")
    key("e")
    pane = state()
    assert pane["talk"] and pane["outside59"]["log"][-1].startswith("pane")
    samples = {"The light holds": "Clear mark", "The second half": "Double mark", "tin tray": "Supper tray"}
    advance(samples)
    assert "tin tray" not in samples and len(samples) == 1
    control("g", "Hotel night desk")
    if os.getenv("FULL59") == "1":
        # The paths to the inside and outside of 206 use independent cars.
        # Never route through the hotel wall from an upper landing.
        key("g")
        control("7", "Yard")
        key("7")
        control("8", "Laundry bell")
        control("g", "Hotel night desk")
        visit("g", "desk", "Hotel night desk")
        advance()
        key("g")
        control("9", "Room 206")
        page.wait_for_function("() => " + SAVE + ".p.z > -53")
        key("9")
        control("7", "Night reception")
        visit("g", "room", "Room 206")
        advance()
        key("g")
        control("7", "Night reception")
        key("7")
        control("8", "Steam laundry")
        visit("g", "shed", "Bicycle shed")
        advance()
        visit("g", "alley", "Ash Lane")
        advance()
        final = state()
        log = final["outside59"]["log"]
        assert all(k in log for k in ("ask", "why", "hold", "square"))
        assert log.count("alley") == log.count("shed") == 2
        with page.expect_download() as download:
            key("p")
        exported = json.loads(download.value.path().read_bytes())["west59"]
        assert exported["outside59"] == final["outside59"]
        assert exported["delivery58"] == checkpoint["delivery58"]
    assert not errors, errors
    page.close()
    print("Wren59 The Outside Room journey passed")


if __name__ == "__main__":
    payload = ticket()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME_BIN"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        try:
            journey(browser, payload)
        finally:
            browser.close()
