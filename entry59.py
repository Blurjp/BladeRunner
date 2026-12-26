"""Test the V59 campaign entry, old save handover, lamp, pause and resume."""
import json
import os
from pathlib import Path
import subprocess
from entry54 import smoke


def outside(page, visible, key, wren, log):
    old = page.evaluate("localStorage.getItem('ebb09en59')")
    # Keep the actual Bay 2 ancestry for this campaign. Finish the earlier
    # chapters in the engine, retaining a V58 save before the new actions.
    node = """
    import {readFileSync} from 'node:fs'
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history59} from './fare59.mjs'
    import {validCase54,actCase54,tickCase54} from './case54.mjs'
    const world=JSON.parse(readFileSync(0,'utf8'))
    const prior=world.sky28.cross41.fare48.wren51
    const {w,q,play}=tour54(2,'relay','shut','own','sit',false,prior)
    for(const step of play)if(step==='atgraft'&&w.pool54?.done)break
    const {ride55,night56,show57,delivery58}=history59(1,history55(w))
    Object.assign(w,{ride55,night56,show57,delivery58})
    if(!actCase54(w,q,'x'))throw Error('No route to the Crown')
    for(let i=0;q.walk&&i<1800&&w.p.x<1518.5;i++)tickCase54(w,q,.08)
    if(w.p.x<1518.5||!validCase54(w)||!w.active||w.outside59)throw Error('Lost Crown save')
    console.log(JSON.stringify(world))
    """
    fixture = subprocess.check_output(["node", "--input-type=module", "-e", node],
                                      input=old, text=True)
    page.goto("about:blank")
    page.add_init_script("if(!localStorage.getItem('ebb09en58')){"
                         "localStorage.setItem('ebb09en58'," + json.dumps(fixture) + ");"
                         "localStorage.removeItem('ebb09en59')}")
    page.goto(Path(os.environ["CAMPAIGN54"]).resolve().as_uri(), timeout=240_000)
    visible(".start28", "Resume", 180_000).click(timeout=120_000)
    buttons = ".reach51 footer button"
    visible(buttons, "Ash Lane", 120_000)

    def speak(stop=False):
        key("g")
        visible(buttons, "Investigate", 140_000)
        key("e")
        for _ in range(55):
            if not wren()["talk"]:
                assert not stop
                return
            items = page.locator(buttons)
            if stop and items.filter(has_text="Red").count():
                return
            assert items.count()
            key("1" if items.count() > 1 else "e")
        raise AssertionError("Missed the end of a conversation")

    speak()
    visible(buttons, "Bicycle shed", 90_000)
    speak()
    visible(buttons, "Laundry bell", 90_000)
    key("g")
    visible(".reach51 h2", "Window cradle", 150_000)
    visible(buttons, "Laundry bell", 90_000)
    key("8")
    visible(buttons, "Step out", 150_000)
    log("V58 handover · reached the first yard landing")
    speak(True)
    visible(buttons, "Red")
    key("2")
    key("2")
    visible(".reach51 footer", "earlier catches")
    current = wren()
    assert current["inShow57"] and current["outside59"]["log"][-2:] == ["red", "red"]
    assert current["p"]["level56"] == 1 and current["p"]["z"] < -53
    key("l")
    visible(".start28", "Resume", 120_000).click(timeout=120_000)
    visible(".reach51 footer", "earlier catches", 120_000)
    for field in ("ride55", "night56", "show57", "delivery58", "outside59", "p", "inShow57"):
        assert wren()[field] == current[field], field
    key("e")
    key("1")
    key("3")
    visible(".reach51 footer", "line opens")
    assert wren()["outside59"]["log"][-3:] == ["go", "amber", "green"]
    assert page.evaluate("localStorage.getItem('ebb09en58')") == fixture
    log("PASS · campaign, Ash Lane, Finn, exterior lift, failed signal, reload, recovery, V58 source intact")


if __name__ == "__main__":
    os.environ.setdefault("CAMPAIGN54", "D09-V59.html")
    smoke("ebb09en59", outside)
