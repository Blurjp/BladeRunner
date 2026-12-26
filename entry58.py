"""Test the V58 campaign entry, old save handover, lamp, pause and resume."""
import json
import os
from pathlib import Path
import subprocess
from entry54 import smoke


def delivery(page, visible, key, wren, log):
    old = page.evaluate("localStorage.getItem('ebb09en58')")
    # Keep the actual Bay 2 ancestry for this campaign. Finish the earlier
    # chapters in the engine, retaining a V57 save before the new actions.
    node = """
    import {readFileSync} from 'node:fs'
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history58} from './fare58.mjs'
    import {validCase54,actCase54,tickCase54} from './case54.mjs'
    const world=JSON.parse(readFileSync(0,'utf8'))
    const prior=world.sky28.cross41.fare48.wren51
    const {w,q,play}=tour54(2,'relay','shut','own','sit',false,prior)
    for(const step of play)if(step==='atgraft'&&w.pool54?.done)break
    const {ride55,night56,show57}=history58(1,history55(w))
    Object.assign(w,{ride55,night56,show57})
    if(!actCase54(w,q,'x'))throw Error('No route to the Crown')
    for(let i=0;q.walk&&i<1800&&w.p.x<1535;i++)tickCase54(w,q,.08)
    if(w.p.x<1535||!validCase54(w)||!w.active||w.delivery58)throw Error('Lost Crown save')
    console.log(JSON.stringify(world))
    """
    fixture = subprocess.check_output(["node", "--input-type=module", "-e", node],
                                      input=old, text=True)
    page.goto("about:blank")
    page.add_init_script("if(!localStorage.getItem('ebb09en57')){"
                         "localStorage.setItem('ebb09en57'," + json.dumps(fixture) + ");"
                         "localStorage.removeItem('ebb09en58')}")
    page.goto(Path(os.environ["CAMPAIGN54"]).resolve().as_uri(), timeout=240_000)
    visible(".start28", "Resume", 180_000).click(timeout=120_000)
    buttons = ".reach51 footer button"
    visible(buttons, "Night Florist", 120_000)
    key("g")
    visible(buttons, "Investigate", 120_000)
    key("e")
    visible(".reach51 footer", "Continue", 90_000)
    assert wren()["delivery58"]["log"] == ["florist"] and wren()["inShow57"]
    for _ in range(40):
        if not wren()["talk"]:
            break
        key("2" if len(page.locator(buttons).all()) > 1 else "e")
    visible(buttons, "Cloakroom", 90_000)
    key("j")
    visible(buttons, "Investigate", 120_000)
    key("e")
    key("e")
    visible(buttons, "Turn over")
    key("e")
    key("e")
    visible(buttons, "right")
    key("3")
    live = wren()
    assert live["inShow57"] and live["delivery58"]["log"][-4:] == ["go", "turn", "lamp", "east"]
    key("l")
    visible(".start28", "Resume", 120_000).click(timeout=120_000)
    visible(buttons, "left", 120_000)
    assert wren()["delivery58"] == live["delivery58"] and wren()["inShow57"]
    key("1")
    visible(".reach51 footer", "shadows")
    assert wren()["delivery58"]["log"][-1] == "west"
    assert page.evaluate("localStorage.getItem('ebb09en57')") == fixture
    log("PASS · V57 handover, florist, brass check, mid-inspection reload, unchanged original")


if __name__ == "__main__":
    os.environ.setdefault("CAMPAIGN54", "D09-V58.html")
    smoke("ebb09en58", delivery)
