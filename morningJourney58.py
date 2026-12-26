"""Run after packing Wren58.html. Only the browser clock and draw stride
are accelerated. Set CLOCK57=1 DRAW_STRIDE57=1 for real-time rendering.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

from crownJourney57 import probe


ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-west-58-e1'))"


def ticket():
    # Start the approach in Node with the original walking controller.
    # The browser resumes on the street by the florist and crosses
    # the seam itself. No pose or choices are set through page scripts.
    source = """
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history58} from './fare58.mjs'
    import {readCase54,actCase54,tickCase54} from './case54.mjs'
    import {storyState58} from './crownCase57.mjs'
    const {w,q,play}=tour54()
    for(const id of play)if(id==='atgraft'&&w.pool54?.done)break
    const {ride55,night56,show57}=history58(0,history55(w))
    Object.assign(w,{ride55,night56,show57})
    if(!actCase54(w,q,'x'))throw Error('Missing Crown route')
    for(let i=0;i<1200&&q.walk&&w.p.x<1537.3;i++)tickCase54(w,q,.08)
    if(w.p.x<1537.3||w.p.x>1538.39)throw Error('Invalid approach')
    const file={west57:w}
    const check=readCase54(file)
    if(!check||check.delivery58||storyState58(check)?.targets[0]!=='florist')
      throw Error('Invalid Crown fixture')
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
        assert w["talk"] and w["inShow57"] and w["delivery58"]["log"][-1] == place
        frame(place)

    def finish_scene(samples=None):
        for _ in range(40):
            w = state()
            if not w["talk"]:
                assert "inShow57" not in w
                return
            caption = footer.locator("p").inner_text()
            for word, label in (samples or {}).copy().items():
                if word in caption:
                    frame(label)
                    samples.pop(word)
            buttons = footer.locator("button")
            assert footer.locator("p").inner_text().strip() and buttons.count()
            k = buttons.first.get_attribute("data-key")
            assert k in ("1", "e")
            key(k)
            assert len(state()["delivery58"]["log"]) == len(w["delivery58"]["log"]) + 1
        raise AssertionError("Scene did not end")

    print("Opening Wren58.html with a legacy Crown save", flush=True)
    page.goto((ROOT / "Wren58.html").as_uri())
    control("o", "Import save")
    page.locator("#import").set_input_files({
        "name": "Crown.json", "mimeType": "application/json", "buffer": payload,
    })
    control("e", "Continue at Orchard Rise")
    key("e")
    for name in ("show57", "night56", "ride55"):
        assert state()[name] == json.loads(payload)["west57"][name], name
    control("g", "Night Florist")
    visit("g", "florist", "Night Florist")
    samples = {"Mind the glass": "Sylvie", "white flower": "Snap", "A drop": "Bead"}
    finish_scene(samples)
    assert not samples, samples
    control("g", "Cold room")
    control("j", "Cloakroom")
    visit("j", "cloak", "Cloakroom")
    key("e")
    control("e", "Turn over the docket")
    key("e")
    control("e", "Lay it under the inspection lamp")
    key("e")
    control("3", "Light from the right")
    key("3")
    key("z")
    checkpoint = state()
    assert checkpoint["delivery58"]["log"][-3:] == ["turn", "lamp", "east"]
    frame("Inspection lamp from the right")
    caption = footer.locator("p").inner_text()
    key("Escape")
    control("e", "Resume")
    assert "inShow57" not in state()
    key("e")
    assert footer.locator("p").inner_text() == caption
    with page.expect_download() as download:
        key("p")
    exported = json.loads(download.value.path().read_bytes())["west58"]
    assert exported["delivery58"] == checkpoint["delivery58"]
    key("l")
    page.reload()
    control("e", "Resume")
    key("e")
    for name in ("delivery58", "show57", "inShow57", "p", "weather", "night56", "ride55"):
        assert state()[name] == checkpoint[name], name
    assert footer.locator("p").inner_text() == caption
    frame("Cloakroom after reload")
    control("1", "Light from the left")
    key("1")
    assert state()["delivery58"]["log"][-2:] == ["east", "west"]
    frame("Docket under the lamp")
    finish_scene()
    control("g", "Cold room")
    assert not errors, errors
    page.close()
    print("Wren58 Morning Delivery journey passed")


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
