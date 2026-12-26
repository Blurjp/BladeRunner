"""Exercise the packed V57 campaign, then load a completed hotel fixture.

The V56 fixture continues the player's actual Bay 2 history through the
preceding cases in Node. All theatre interaction is driven by browser keys.
"""
import json
import os
import subprocess

from entry54 import smoke


def crown(page, visible, key, wren, log):
    old = page.evaluate("localStorage.getItem('ebb09en57')")
    node = """
    import {readFileSync} from 'node:fs'
    import {tour54} from './tour54.mjs'
    import {history55} from './inside55.mjs'
    import {history57} from './fare57.mjs'
    import {validCase54,actCase54,tickCase54} from './case54.mjs'
    const world=JSON.parse(readFileSync(0,'utf8'))
    const prior=world.sky28.cross41.fare48.wren51
    const {w,q,play}=tour54(2,'relay','shut','own','sit',false,prior)
    for(const step of play)if(step==='atgraft'&&w.pool54?.done)break
    const {ride55,night56}=history57(0,history55(w))
    Object.assign(w,{ride55,night56})
    if(!actCase54(w,q,'5'))throw Error('Merrow Hotel')
    for(let i=0;q.walk&&i<1800;i++)tickCase54(w,q,.08)
    if(q.walk||w.p.x<1520||!validCase54(w)||!w.active||w.show57)throw Error('Merrow fixture')
    console.log(JSON.stringify(world))
    """
    fixture = subprocess.check_output(["node", "--input-type=module", "-e", node],
                                      input=old, text=True)
    # Isolated test origin. A new page on the same origin reads the previous
    # slot through the real migration path and leaves the old bytes untouched.
    page.goto("about:blank")
    page.add_init_script("if(!localStorage.getItem('ebb09en56')){"
                         "localStorage.setItem('ebb09en56'," + json.dumps(fixture) + ");"
                         "localStorage.removeItem('ebb09en57')}")
    from pathlib import Path
    page.goto(Path(os.environ["CAMPAIGN54"]).resolve().as_uri(), timeout=240_000)
    visible(".start28", "Resume", 180_000).click(timeout=120_000)
    visible(".reach51", "Crown", 120_000)
    key("x")
    visible(".reach51 footer button", "Investigate", 120_000)
    key("e")
    visible(".reach51 footer", "Continue", 90_000)
    assert wren()["show57"]["acts"] == ["boxoffice"] and wren()["inShow57"]
    for _ in range(16):
        if not wren()["talk"]:
            break
        key("1" if len(page.locator(".reach51 footer button").all()) > 1 else "e")
    visible(".reach51 footer button", "Projection booth", 90_000)
    key("j")
    visible(".reach51 footer button", "Investigate", 120_000)
    key("e")
    key("e")
    key("1")
    live = wren()
    assert live["inShow57"] and live["show57"]["acts"][-1] == "left"
    key("l")
    visible(".start28", "Resume", 120_000).click(timeout=120_000)
    visible(".reach51 footer", "Continue", 120_000)
    assert wren()["show57"] == live["show57"] and wren()["inShow57"]
    assert page.evaluate("localStorage.getItem('ebb09en56')") == fixture
    log("PASS · prior campaign, booth, mid-print resume and unchanged original")


if __name__ == "__main__":
    os.environ.setdefault("CAMPAIGN54", "D09-V57.html")
    smoke("ebb09en57", crown)
