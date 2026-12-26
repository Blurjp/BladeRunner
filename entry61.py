"""Fresh campaign, V60 upgrade, Nightjar transfer and compact save exchange.

Run from V29 after building both editions. The campaign clock and WebGL
draw settings come from entry54.smoke. The compact device has no WebGL.
"""
import json
import os
from pathlib import Path
import subprocess

from entry54 import smoke


ROOT = Path(__file__).resolve().parent
HISTORY = ("ride55", "night56", "show57", "delivery58", "outside59", "return60")
CABIN = (*HISTORY, "windows61", "inWindows61", "link61", "p", "talk", "seated")


def before_arc(raw):
    return json.loads(raw)["sky28"]["cross41"]["fare48"]["wren51"]


def crossing(page, visible, key, wren, log):
    # Advance the actual Wren from the new campaign to a finished V60
    # narrative. Everything from the transfer call on uses the keyboard.
    node = """
    import {readFileSync} from 'node:fs'
    import {ticket61} from './ticket61.mjs'
    import {status61} from './windows61.mjs'
    const world=JSON.parse(readFileSync(0,'utf8'))
    const w=world.sky28.cross41.fare48.wren51
    if(ticket61(0,w)!==w||!w.active||!w.return60||w.windows61||w.link61||
       status61(w)?.targets[0]!=='iris')throw Error('No active V60 ticket')
    console.log(JSON.stringify(world))
    """
    old = page.evaluate("localStorage.getItem('ebb09en61')")
    fixture = subprocess.check_output(["node", "--input-type=module", "-e", node],
                                      input=old, text=True, cwd=ROOT)
    page.goto("about:blank")
    page.add_init_script("if(!localStorage.getItem('ebb09en60')){"
                         "localStorage.setItem('ebb09en60'," + json.dumps(fixture) + ");"
                         "localStorage.removeItem('ebb09en61')}")
    page.goto(Path(os.environ["CAMPAIGN54"]).resolve().as_uri(), timeout=240_000)

    def resume():
        visible(".start28", "Resume", 180_000).click(timeout=120_000)

    def untouched():
        assert page.evaluate("localStorage.getItem('ebb09en60')") == fixture
        now, then = wren(), before_arc(fixture)
        for field in HISTORY:
            assert now[field] == then[field], field

    resume()
    buttons = ".reach51 footer button"
    footer = ".reach51 footer"
    visible(buttons, "Investigate", 150_000)
    key("e")
    now = wren()
    assert now["inWindows61"] and now["windows61"]["log"] == ["iris"]
    untouched()
    log("V60 save · Iris aboard Wren")
    for _ in range(36):
        if not wren()["talk"]:
            break
        key("1" if page.locator(buttons).count() > 1 else "e")
    visible(buttons, "Helm")
    assert "ask" in wren()["windows61"]["log"]
    key("g")
    visible(buttons, "Take the wheel", 150_000)
    key("e")
    visible(buttons, "Meet Nightjar")
    key("g")
    visible(buttons, "Stand up")
    now = wren()
    assert now["seated"] and now["b"]["auto"] and not now["link61"]["out"]
    key("e")
    visible(buttons, "Starboard gate", 90_000)
    assert not wren()["seated"]
    key("g")
    visible(footer, "Keep clear until both ramps are down", 240_000)
    visible(buttons, "Graham Mercer", 150_000)
    visible(buttons, "Vivian Reed")
    log("PASS · stood up on pilot, Nightjar descended, both ramps secured")
    key("g")
    visible(buttons, "Investigate", 150_000)
    key("e")
    key("e")
    visible(".reach51 h2", "Graham Mercer", 120_000)
    visible(footer, "Hello, Eli.")
    before = wren()
    assert before["inWindows61"] and before["talk"]
    assert before["windows61"]["log"][-2:] == ["graham", "go"]
    assert before["link61"] == {"t": 14.4, "out": False}
    assert before["p"]["area"] == "boat" and before["p"]["z"] > 6.35
    assert before["b"]["auto"] and not before["b"]["dock"]
    key("l")
    visible(".start28", "Resume", 120_000)
    page.reload(timeout=240_000)
    resume()
    visible(footer, "Hello, Eli.", 150_000)
    current = wren()
    for field in CABIN:
        assert before[field] == current[field], field
    untouched()
    log("PASS · gangway to Graham, restored in the cabin, V60 untouched")
    key("l")
    visible(".start28", "Resume", 120_000)
    source = page.evaluate("localStorage.getItem('ebb09en61')")
    exported = compact_round_trip(page.context.browser, source)
    page.locator("#load").set_input_files({
        "name": "Campaign61.json", "mimeType": "application/json", "buffer": exported
    })
    restored = before_arc(exported)
    page.wait_for_function("""n=>{
        const w=JSON.parse(localStorage.ebb09en61).sky28.cross41.fare48.wren51
        return w.windows61?.log?.length===n
    }""", arg=len(restored["windows61"]["log"]), timeout=90_000)
    resume()
    visible(footer, "Which one?", 150_000)
    current = wren()
    for field in CABIN:
        assert current[field] == restored[field], field
    untouched()
    log("PASS · advanced in compact chart mode, imported the full city back into Nightjar")


def compact_round_trip(browser, original):
    context = browser.new_context(viewport={"width": 990, "height": 680})
    try:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.add_init_script("""{
            const get=HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext=function(k,...args){
                return k==='webgl2'?null:get.call(this,k,...args)
            }
        }""")
        page.goto((ROOT / "play/The_Last_Three_Windows_V61.html").as_uri())
        page.locator("#import").set_input_files({
            "name": "Trip.json", "mimeType": "application/json", "buffer": original.encode()
        })
        enter = page.locator('#ui button[data-key=e]')
        enter.filter(has_text="Continue at Nightjar").wait_for()
        key = page.keyboard.press
        key("e")
        page.locator("#ui h2").filter(has_text="Graham Mercer").wait_for()
        key("e")
        page.locator("#ui footer").filter(has_text="Which one?").wait_for()
        key("l")
        page.reload()
        enter.filter(has_text="Resume").wait_for()
        key("e")
        page.locator("#ui footer").filter(has_text="Which one?").wait_for()
        key("k")
        send = page.locator('#ui button[data-key=b]').filter(has_text="Export campaign")
        with page.expect_download() as dl:
            send.click()
        updated = dl.value.path().read_bytes()
        before, after = before_arc(original), before_arc(updated)
        assert after["windows61"]["log"] == before["windows61"]["log"] + ["go"]
        assert after["active"] is True
        for field in CABIN:
            if field != "windows61":
                assert before[field] == after[field], field
        a, b = json.loads(original), json.loads(updated)
        for obj in (a, b):
            del obj["sky28"]["cross41"]["fare48"]["wren51"]
        assert a == b
        # Cancelling the preview keeps the city. Starting a preset drops it.
        key("l")
        key("1")
        key("Escape")
        key("e")
        key("k")
        assert send.count() == 1
        key("l")
        key("1")
        key("e")
        key("k")
        assert send.count() == 0
        assert not errors, errors
        return updated
    finally:
        context.close()


if __name__ == "__main__":
    os.environ.setdefault("CAMPAIGN54", "D09-V61.html")
    smoke("ebb09en61", crossing)
