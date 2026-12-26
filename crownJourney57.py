"""Run after packing Wren57.html. Only the browser clock and draw stride
are accelerated. Set CLOCK57=1 DRAW_STRIDE57=1 for real-time rendering.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

from prove57 import PROBE


ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-west-57-e1'))"


def ticket():
    # Start the approach in Node with the original walking controller.
    # The browser resumes on the Merrow side of the bridge and crosses
    # the seam itself. No pose or choices are set through page scripts.
    source = """
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history57} from './fare57.mjs'
    import {readCase54,showState57,actCase54,tickCase54} from './case54.mjs'
    const {w,q,play}=tour54()
    for(const id of play)if(id==='atgraft'&&w.pool54?.done)break
    const {ride55,night56}=history57(0,history55(w))
    Object.assign(w,{ride55,night56})
    if(!actCase54(w,q,'x'))throw Error('Missing Crown route')
    for(let i=0;i<1200&&q.walk&&w.p.x<1535;i++)tickCase54(w,q,.08)
    if(w.p.x<1535||w.p.x>1536.56)throw Error('Invalid approach')
    const file={west56:w}
    const check=readCase54(file)
    if(!check||check.show57||showState57(check)?.targets[0]!=='boxoffice')
      throw Error('Invalid Merrow fixture')
    console.log(JSON.stringify(file))
    """
    return subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=ROOT)


def probe():
    scale = float(os.getenv("CLOCK57", "10"))
    stride = int(os.getenv("DRAW_STRIDE57", "480"))
    if not 1 <= scale <= 16 or stride < 1:
        raise ValueError("Set CLOCK57 to 1..16 and DRAW_STRIDE57 to a positive integer")
    # Reuse the chapter's WebGL diagnostics. Render full frames on demand
    # as well as on the regular cadence, even with a software GPU.
    return PROBE.replace("'street'", "'world'") + """;{
      const request = window.requestAnimationFrame.bind(window)
      let previous, current, count=0, paint=true
      window.requestAnimationFrame=fn=>request(t=>{
        if(previous!==t){
          current=previous===undefined?t:current+Math.min(125,(t-previous)*SCALE)
          previous=t
          paint=count++%STRIDE===0
        }
        fn(current)
      })
      const proto=WebGL2RenderingContext.prototype
      for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        const fn=proto[name]
        proto[name]=function(...args){
          if(paint||window.__crown.pending)return fn.apply(this,args)
        }
      }
    }""".replace("SCALE", str(scale)).replace("STRIDE", str(stride))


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
        assert w["talk"] and w["inShow57"] and w["show57"]["acts"][-1] == place
        frame(place)

    def finish_scene():
        for _ in range(40):
            w = state()
            if not w["talk"]:
                assert "inShow57" not in w
                return
            buttons = footer.locator("button")
            assert footer.locator("p").inner_text().strip() and buttons.count()
            k = buttons.first.get_attribute("data-key")
            assert k in ("1", "e")
            key(k)
            assert len(state()["show57"]["acts"]) == len(w["show57"]["acts"]) + 1
        raise AssertionError("Scene did not end")

    print("Opening Wren57.html", flush=True)
    page.goto((ROOT / "Wren57.html").as_uri())
    control("o", "Import save")
    page.locator("#import").set_input_files({
        "name": "Merrow.json", "mimeType": "application/json", "buffer": payload,
    })
    control("e", "Continue at Orchard Rise")
    key("e")
    assert state()["night56"] == json.loads(payload)["west56"]["night56"]
    control("g", "Crown box office")
    visit("x", "boxoffice", "Crown box office")
    finish_scene()
    control("g", "Stage door")
    control("j", "Projection booth")
    visit("j", "booth", "Projection booth")
    key("e")
    control("1", "The man at the door")
    key("1")
    frame("Projected print")
    key("z")
    checkpoint = state()
    assert checkpoint["show57"]["acts"][-1] == "left"
    caption = footer.locator("p").inner_text()
    key("Escape")
    control("e", "Resume")
    assert "inShow57" not in state()
    key("e")
    assert footer.locator("p").inner_text() == caption
    with page.expect_download() as download:
        key("p")
    exported = json.loads(download.value.path().read_bytes())["west57"]
    assert exported["show57"] == checkpoint["show57"]
    key("l")
    page.reload()
    control("e", "Resume")
    key("e")
    for name in ("show57", "inShow57", "p", "weather", "night56", "ride55"):
        assert state()[name] == checkpoint[name], name
    assert footer.locator("p").inner_text() == caption
    frame("Booth after reload")
    finish_scene()
    control("g", "Stage door")
    visit("g", "stage", "Stage door")
    key("e")
    frame("Ada")
    key("Escape")
    key("1")
    control("e", "Revisit Coach 04")
    assert state()["show57"]["acts"][-2:] == ["stage", "go"]
    assert not errors, errors
    page.close()
    print("Wren57 Crown Theatre journey passed")


if __name__ == "__main__":
    payload = ticket()
    with sync_playwright() as pw:
        chrome = os.getenv("CHROME_BIN")
        browser = pw.chromium.launch(
            executable_path=chrome, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        try:
            journey(browser, payload)
        finally:
            browser.close()
