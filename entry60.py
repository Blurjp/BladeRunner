"""Campaign smoke, V59 save upgrade, scope registration and first crossing."""
import json
import os
from pathlib import Path
import subprocess
from entry54 import smoke


def crossing(page, visible, key, wren, log):
    node = """
    import {readFileSync} from 'node:fs'
    import {ticket60} from './ticket60.mjs'
    const world=JSON.parse(readFileSync(0,'utf8'))
    const w=world.sky28.cross41.fare48.wren51
    if(ticket60(0,w)!==w||!w.active||w.return60)throw Error('No active V59 ticket')
    console.log(JSON.stringify(world))
    """
    old = page.evaluate("localStorage.getItem('ebb09en60')")
    fixture = subprocess.check_output(["node", "--input-type=module", "-e", node], input=old, text=True)
    page.goto("about:blank")
    page.add_init_script("if(!localStorage.getItem('ebb09en59')){"
                         "localStorage.setItem('ebb09en59'," + json.dumps(fixture) + ");"
                         "localStorage.removeItem('ebb09en60')}")
    page.goto(Path(os.environ["CAMPAIGN54"]).resolve().as_uri(), timeout=240_000)
    visible(".start28", "Resume", 180_000).click(timeout=120_000)
    buttons = ".reach51 footer button"
    footer = ".reach51 footer"
    visible(buttons, "Investigate", 150_000)
    log("V59 save · entered Wren")
    key("e")
    for _ in range(36):
        if not wren()["talk"]:
            break
        key("1" if page.locator(buttons).count() > 1 else "e")
    visible(buttons, "Stern viewer", 90_000)
    key("g")
    visible(buttons, "Investigate", 140_000)
    key("e")
    for _ in range(12):
        if page.locator(buttons).filter(has_text="Lock").count():
            break
        key("e")
    visible(buttons, "Left", 60_000)
    key("2")
    key("e")
    visible(footer, "still apart")
    before = wren()
    assert before["inReturn60"] and before["return60"]["dial"] == -1
    key("l")
    visible(".start28", "Resume", 120_000).click(timeout=120_000)
    visible(footer, "still apart", 120_000)
    for field in ("p", "return60", "inReturn60", "outside59", "delivery58", "show57"):
        assert before[field] == wren()[field], field
    key("2")
    visible(footer, "marks meet")
    key("e")
    visible(buttons, "Middle")
    key("3")
    for _ in range(24):
        if not wren()["talk"]:
            break
        key("e")
    visible(buttons, "Helm")
    key("g")
    visible(buttons, "Take the wheel", 150_000)
    key("e")
    visible(buttons, "Pilot to West Pier")
    key("g")
    visible(buttons, "Stand up")
    key("e")
    visible(buttons, "Returns office", 180_000)
    key("g")
    visible(buttons, "Investigate", 180_000)
    key("e")
    key("e")
    visible(".reach51 h2", "Martin Doyle", 120_000)
    assert wren()["b"]["dock"] == "west" and wren()["p"]["x"] < 1453.42
    assert page.evaluate("localStorage.getItem('ebb09en59')") == fixture
    log("PASS · scope restore, West Pier pilot, walk to Martin, V59 untouched")
    key("l")
    visible(".start28", "Resume", 120_000)
    current = page.evaluate("localStorage.getItem('ebb09en60')")
    exported = compact_round_trip(page.context.browser, current)
    page.locator("#load").set_input_files({
        "name": "Campaign60.json", "mimeType": "application/json", "buffer": exported
    })
    page.wait_for_function("""n=>{
        const w=JSON.parse(localStorage.ebb09en60).sky28.cross41.fare48.wren51
        return w.return60?.log?.length===n
    }""", arg=len(before_arc(exported)["return60"]["log"]), timeout=90_000)
    visible(".start28", "Resume", 120_000).click(timeout=120_000)
    visible(footer, timeout=150_000)
    assert wren()["return60"] == before_arc(exported)["return60"]
    assert wren()["talk"] and wren()["inReturn60"]
    log("PASS · imported full campaign, advanced in chart mode, returned to same scene in campaign")


def before_arc(raw):
    return json.loads(raw)["sky28"]["cross41"]["fare48"]["wren51"]


def compact_round_trip(browser, original):
    # Simulate a player taking a campaign onto a device without WebGL.
    context = browser.new_context(viewport={"width": 990, "height": 680})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script("""{
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(k,...args){
            return k==='webgl2'?null:get.call(this,k,...args)
        }
    }""")
    page.goto(Path("play/The_Return_Fare_V60.html").resolve().as_uri())
    page.locator("#import").set_input_files({
        "name": "Trip.json", "mimeType": "application/json", "buffer": original.encode()
    })
    page.locator('#ui button[data-key=e]').filter(has_text="Continue at West Pier").wait_for()
    key = page.keyboard.press
    key("e")
    page.locator("#ui h2").filter(has_text="Martin Doyle").wait_for()
    key("e")
    key("l")
    page.reload()
    page.locator('#ui button[data-key=e]').filter(has_text="Resume").wait_for()
    key("e")
    key("k")
    send = page.locator('#ui button[data-key=b]').filter(has_text="Export campaign")
    with page.expect_download() as dl:
        send.click()
    updated = dl.value.path().read_bytes()
    assert len(before_arc(updated)["return60"]["log"]) == len(before_arc(original)["return60"]["log"]) + 1
    assert before_arc(updated)["active"] is True
    a, b = json.loads(original), json.loads(updated)
    for obj in (a, b):
        del obj["sky28"]["cross41"]["fare48"]["wren51"]
    assert a == b
    # Backing out of a preview keeps the parent. Starting a preset drops it.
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
    context.close()
    return updated


if __name__ == "__main__":
    os.environ.setdefault("CAMPAIGN54", "D09-V60.html")
    smoke("ebb09en60", crossing)
