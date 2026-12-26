"""Play the packed Wren60 campaign from a V59 import through both crossings.

Only the clock and draw cadence are accelerated. Set CLOCK57=1 and
DRAW_STRIDE57=1 for real time. Run with CHROME_BIN or Playwright's Chromium.
"""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

from crownJourney57 import probe


ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-west-60-e1'))"
HISTORY = ("outside59", "delivery58", "show57", "night56", "ride55")


def ticket():
    # Generate the same docked V59 start used by the selected card.
    # Play the narrative separately in Node to obtain expected prompts.
    # Only the untouched V59 save is sent to the browser.
    source = """
    import {ticket60} from './ticket60.mjs'
    import {status60,advance60,panes60,locations60} from './return60.mjs'
    const west59=ticket60(1),w=structuredClone(west59),scenes=[]
    const plan=['trade','key','official','horn','blue','desk','ward','pay','beth','wait']
    for(let i=0;i<180;i++){
      const s=status60(w)
      if(s.done){
        if(!s.result.sharp||s.result.proof!=='ward'||s.result.terms!=='pay')
          throw Error('Unexpected fixture')
        console.log(JSON.stringify({west59,scenes,log:w.return60.log}))
        break
      }
      const {choices,walk,place,shot,text,dial}=s.row
      const ids=choices.map(c=>c[0])
      let chosen=ids.includes('left')?panes60[s.index]:plan.find(k=>ids.includes(k))||ids[0]
      if(walk)scenes.push({place:chosen,label:locations60[chosen],lines:[]})
      else if(dial){
        scenes.at(-1).lines.push({dial:s.offset})
        for(let j=0;j<Math.abs(s.offset);j++)
          if(!advance60(w,s.offset>0?'minus':'plus'))throw Error('Viewer blocked')
      }else scenes.at(-1).lines.push({text,shot,key:ids.length===1?'e':String(1+ids.indexOf(chosen))})
      if(!advance60(w,chosen))throw Error('Invalid fixture '+place)
    }
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=ROOT))


def journey(browser, fixture):
    errors = []
    page = browser.new_page(viewport={"width": 960, "height": 540}, device_scale_factor=.5)
    page.set_default_timeout(150_000)
    page.on("pageerror", lambda exc: errors.append(exc.stack or str(exc)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("crash", lambda _: errors.append("Chromium page crashed"))
    page.add_init_script(probe())
    key = page.keyboard.press
    footer = page.locator("#ui footer")

    def state():
        w = page.evaluate(SAVE)
        assert w and not errors, errors
        return w

    def control(k, label):
        page.locator(f'#ui button[data-key="{k}"]').filter(has_text=label).first.wait_for()
        assert not errors, errors

    def frame(label):
        page.evaluate("window.__crown.pending=true")
        page.wait_for_function("!window.__crown.pending", polling=100)
        sample = page.evaluate("window.__crown")
        assert not errors and not sample["errors"], errors or sample["errors"]
        assert sample["frame"]["colors"] > 16, sample
        print(label, sample["frame"], flush=True)

    def restore():
        w = state()
        key("l")
        control("e", "Resume")
        key("e")
        check = state()
        for name in (*HISTORY, "p", "return60", "inReturn60", "talk", "weather"):
            assert w.get(name) == check.get(name), name

    def align(offset):
        control("e", "Lock")
        key("e")
        assert state()["return60"]["miss"] == 1
        direction = "1" if offset > 0 else "2"
        for n in range(abs(offset)):
            key(direction)
            assert state()["return60"]["dial"] == offset + (n+1)*(-1 if offset > 0 else 1)
            if not n:
                restore()
        assert "marks meet" in footer.locator("p").inner_text()
        frame("Registered plates")
        key("e")
        assert "dial" not in state()["return60"] and "miss" not in state()["return60"]

    def cross(dock, label):
        print("Boarding for", label, flush=True)
        control("g", "Helm")
        key("g")
        control("e", "Take the wheel")
        key("e")
        control("g", "Pilot to "+label)
        assert state()["seated"]
        key("g")
        assert state()["b"]["auto"] == dock
        key("e")
        w = state()
        assert not w["seated"] and w["b"]["auto"] == dock and w["p"]["area"] == "boat"
        frame("Under way to "+label)
        page.wait_for_function("dock => "+SAVE+".b.dock === dock", arg=dock, polling=100)
        w = state()
        assert not w["seated"] and not w["b"]["auto"] and w["p"]["area"] == "boat"

    def load(payload, name):
        control("o", "Import save")
        page.locator("#import").set_input_files({
            "name": name, "mimeType": "application/json", "buffer": payload,
        })
        control("e", "Continue at Orchard Rise")
        key("e")
        for field in HISTORY:
            assert state()[field] == fixture["west59"][field], field

    page.goto((ROOT / "Wren60.html").as_uri())
    load(json.dumps({"west59": fixture["west59"]}).encode(), "Wren59.json")
    shots = {"portrait", "ticket", "cord", "console", "back"}
    assert [s["place"] for s in fixture["scenes"]] == [
        "iris", "stern", "counter", "slip", "press60", "counter", "console", "counter", "back"]
    for index, scene in enumerate(fixture["scenes"]):
        place = scene["place"]
        if index == 2:
            cross("west", "West Pier")
        if place == "back":
            cross("orchard", "Orchard Rise")
        print("Following", scene["label"], flush=True)
        key("g")
        control("e", "Investigate")
        key("e")
        w = state()
        assert w["inReturn60"] and w["talk"]
        assert w["return60"]["log"][-1].startswith(place)
        assert w["p"]["area"] == ("boat" if place in ("iris", "stern", "back") else "west")
        if place == "console":
            assert w["p"]["level"] > 0
        if place == "counter":
            assert not w["p"].get("level", 0)
        for line in scene["lines"]:
            if "dial" in line:
                align(line["dial"])
                continue
            text = footer.locator("p").text_content()
            assert line["text"] in text, (line, text)
            if line["shot"] in shots:
                frame(line["shot"])
                shots.remove(line["shot"])
            key(line["key"])
        assert not state()["talk"] and not state().get("inReturn60")
    assert not shots, shots
    w = state()
    assert w["return60"]["log"] == fixture["log"]
    assert w["b"]["dock"] == "orchard"
    with page.expect_download() as download:
        key("p")
    data = download.value.path().read_bytes()
    exported = json.loads(data)["west60"]
    assert exported["return60"] == w["return60"]
    key("l")
    load(data, "Exported-Wren60.json")
    assert state()["return60"] == exported["return60"]
    assert "End of chapter" in footer.text_content()
    assert not errors, errors
    page.close()
    print("Wren60 both crossings, exchange and export passed", len(fixture["log"]), "actions")


if __name__ == "__main__":
    fixture = ticket()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME_BIN"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        try:
            journey(browser, fixture)
        finally:
            browser.close()
