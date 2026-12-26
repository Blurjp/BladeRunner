"""Keyboard proof for The Long Ring, from a completed V51 Ward Seven save.

Run inside V29 with Python, Playwright, Chromium and Node:
    python -u prove52.py                # Wren52.html, import /tmp/short51.json
    python -u prove52.py --campaign     # D09.html, migrate /tmp/wren51.json
    python -u prove52.py --both         # two fresh browser contexts in sequence

GAME52, CAMPAIGN52, SHORT51, WREN51 and CHROME_BIN override defaults.
SCREENSHOT52=/tmp/{build}-{scene}.png captures selected frames. Set SCENES52
to a comma-separated subset of shop,lift,eddie,board,copy,roof,licence,coda.
SAVE52=/tmp/{build}.json preserves the actual export or campaign save.
DRAW_STRIDE52=1 CLOCK52=1 for unsampled, real-time playback. RESUME52=0
skips the mid-ride restart. No runtime quest or player state is written.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
from time import monotonic

from playwright.sync_api import sync_playwright


def cue_text():
    # The shipped lines are the assertion oracle, not a second transcript.
    source = "import {script52} from './long52.mjs';console.log(JSON.stringify(script52()))"
    raw = subprocess.check_output(["node", "--input-type=module", "-e", source],
                                  cwd=Path(__file__).resolve().parent)
    return {cue["at"]: cue["text"] for cue in json.loads(raw)}


def wren(save):
    return save["sky28"]["cross41"]["fare48"]["wren51"]


def proof(browser, captions, campaign):
    build = "campaign" if campaign else "standalone"
    game = Path(os.getenv("CAMPAIGN52", "D09.html") if campaign else
                os.getenv("GAME52", "Wren52.html")).resolve(strict=True)
    fixture = Path(os.getenv("WREN51", "/tmp/wren51.json") if campaign else
                   os.getenv("SHORT51", "/tmp/short51.json")).resolve(strict=True)
    old = fixture.read_text(encoding="utf-8")
    prior = wren(json.loads(old)) if campaign else json.loads(old)["west51"]
    assert prior["a"]["outcome"] == "relief" and prior["a"]["chair"]
    assert prior["a"]["done"] and prior["prior"]["verdict"] == "boat"
    assert prior["p"]["area"] == prior["b"]["dock"] == "west"
    slot = "ebb09en52" if campaign else "ebb-west-52-e1"
    root = ":is(.reach51,.reach52)" if campaign else "#ui"
    stride = int(os.getenv("DRAW_STRIDE52", "500"))
    clock = float(os.getenv("CLOCK52", "12"))
    if stride < 1 or not 1 <= clock <= 16:
        raise ValueError("Expected positive DRAW_STRIDE52, 1..16 CLOCK52")
    screenshots = os.getenv("SCREENSHOT52", "")
    scenes = set(os.getenv("SCENES52", "shop,eddie,board,roof").split(","))
    restart = os.getenv("RESUME52", "1") != "0"
    start = monotonic()
    errors = []
    checks = 0

    def log(*args):
        print(f"[{build} {monotonic()-start:6.1f}s]", *args, flush=True)

    def error(text):
        errors.append(text[:1200])
        log("Browser error", errors[-1])

    context = browser.new_context(device_scale_factor=float(os.getenv("DPR52", "1")),
                                  viewport={"width": int(os.getenv("WIDTH52", "960")),
                                            "height": int(os.getenv("HEIGHT52", "540"))})
    p = context.new_page()
    p.set_default_timeout(30_000)
    p.on("pageerror", lambda e: error(e.stack or str(e)))
    p.on("console", lambda m: error(m.text) if m.type == "error" else None)
    if campaign:
        # Supply the exact historical export once on this clean origin. A
        # reload must recover the real new slot, never seed it from a fixture.
        p.add_init_script("if(!localStorage.getItem('ebb09en52') && !localStorage.getItem('ebb09en51'))"
                          "localStorage.setItem('ebb09en51'," + json.dumps(old) + ");")
    p.add_init_script("""{
        const play=HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play=function(...args){
            if(this.src.startsWith('data:audio/mpeg'))window.proveSpeech52=this
            return play.apply(this,args)
        }
        const request=window.requestAnimationFrame.bind(window)
        const now=performance.now.bind(performance),start=now()
        let count=0,prior=null,frame=start,paint=true
        // The campaign polls performance.now; the standalone uses RAF.
        if(MAIN && SCALE>1)performance.now=()=>start+(now()-start)*SCALE
        window.requestAnimationFrame=f=>request(t=>{
            if(t!==prior){
                frame=prior===null?t:frame+Math.min(125,Math.max(0,t-prior)*SCALE)
                prior=t;paint=!(count++%STRIDE)
            }
            f(MAIN?t:frame)
        })
        if(STRIDE>1){
            const gl=WebGL2RenderingContext.prototype
            for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
                const draw=gl[name]
                gl[name]=function(...args){
                    if(paint||window.proveCapture52)return draw.apply(this,args)
                }
            }
        }
    }""".replace("MAIN", json.dumps(campaign)).replace("SCALE", str(clock)).replace("STRIDE", str(stride)))
    key = p.keyboard.press

    def visible(selector, text="", timeout=12_000):
        assert not errors, errors[:3]
        result = p.locator(selector)
        if text:
            result = result.filter(has_text=text)
        result.first.wait_for(state="visible", timeout=timeout)
        assert not errors, errors[:3]
        return result.first

    def shot(scene):
        if not screenshots or scene not in scenes:
            return
        path = Path(screenshots.format(build=build, scene=scene))
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            p.evaluate("""async()=>{
                window.proveCapture52=true
                for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
            }""")
            p.screenshot(path=str(path))
        finally:
            p.evaluate("window.proveCapture52=false")

    def raw_state():
        raw = p.evaluate("slot=>localStorage.getItem(slot)", slot)
        assert raw, "Missing save in " + slot
        return json.loads(raw)

    def state():
        save = raw_state()
        return wren(save) if campaign else save

    def case():
        return state()["x52"]

    def hear(sequence):
        nonlocal checks
        for item in sequence.split():
            cue, _, choice = item.partition("/")
            visible(root + " footer p", captions[cue])
            checks += 1
            key(choice or "e")

    def listen():
        p.wait_for_function("""() => {
            const audio=window.proveSpeech52
            return audio && !audio.error && !audio.muted && audio.currentTime>.05
        }""", timeout=18_000)

    def resume():
        if campaign:
            visible(".start28", "Resume", 180_000).click(timeout=180_000)
        else:
            visible("#ui.intro button[data-key=e]", "Resume", 75_000)
            key("e")
        visible(root + " footer", timeout=180_000)

    def lift_phase(moving):
        p.wait_for_function("""([slot,main,moving])=>{
            const save=JSON.parse(localStorage.getItem(slot))
            const w=main?save?.sky28?.cross41?.fare48?.wren51:save
            const l=w?.lift52
            return l && (moving?l.ride && l.target===1 && l.phase==='moving':
                !l.ride && l.phase==='idle' && l.level===1 && w.p.level===1)
        }""", arg=[slot, campaign, moving], timeout=120_000)

    def ride_reload():
        lift_phase(True)
        key("l")
        visible(".start28" if campaign else "#ui.intro", "Resume", 120_000)
        saved = state()
        car = saved["lift52"]
        assert car["ride"] and car["target"] == 1 and car["phase"] != "idle", car
        assert saved["x52"]["shop"] and not saved["x52"]["met"]
        log("Restart during lift ride", car["phase"], round(car["elapsed"], 3))
        p.reload(timeout=210_000)
        resume()
        lift_phase(False)
        shot("lift")
        restored = state()
        assert restored["x52"] == saved["x52"]
        assert abs(restored["p"]["x"] - 1487.5) < .95
        assert 7.49 <= restored["p"]["z"] <= 9.23
        log("Restored the passenger on the exchange floor")

    stops = {"shop": ("1", "Night Flowers", 0), "office": ("2", "Eddie Bell", 1),
             "desk": ("3", "Trunk desk", 1), "roof": ("4", "Roof lamp", 2)}

    def visit(place, reload_ride=False):
        digit, label, level = stops[place]
        log("Walking to", label)
        key(digit)
        if reload_ride and restart:
            ride_reload()
            key(digit)  # the guided walk is transient, the lift ride persists
        visible(root + " footer small", "E · " + label, 140_000)
        key("e")
        w = state()
        assert w["talk"] and w["p"]["area"] == "west", (label, w["p"])
        assert w["p"].get("level", 0) == level and w["lift52"]["level"] == level
        assert not w["lift52"]["ride"] and w["lift52"]["phase"] == "idle"

    def desk():
        visible(root + " .controls52")
        assert case()["at"] == "patch"

    def close_desk():
        desk()
        key("Escape")
        assert not state()["talk"] and case()["at"] is None

    def dial():
        desk()
        key("h")
        visible(root + " .manual52")
        key("h")
        for digit, arrow, clicks in [("1", "ArrowRight", 5), ("2", "ArrowLeft", 3), ("3", "ArrowLeft", 2)]:
            key(digit)
            for _ in range(clicks):
                key(arrow)
        key("4")
        key("6")
        s = state()["desk52"]
        assert (s["cabinet"], s["bay"], s["extension"]) == (36, 10, 8)
        assert s["source"] == "local" and s["patch"] and s["mode"] == "idle"
        shot("board")

    def confirm(digit):
        desk()
        key(digit)
        visible(root + " .controls52 button", "Cancel")
        key("x")
        assert not state()["desk52"]["record"] and state()["desk52"]["mode"] != "ring"
        key(digit)
        visible(root + " .controls52 button", "Cancel")
        if digit == "7":
            shot("copy")
        key("c")

    def call_back():
        # Make a deliberate wrong attempt so the accessibility aid can be
        # tested even if the build retains the three dials between visits.
        desk()
        s = state()["desk52"]
        if s["mode"] != "idle":
            key("x")
        if s["source"] != "external":
            key("5")
        if not s["patch"]:
            key("6")
        if (s["cabinet"], s["bay"], s["extension"]) == (36, 10, 8):
            key("3")
            key("ArrowRight")
        key("e")
        visible(root + " .controls52 button", "Copy ace")
        assert case()["at"] == "patch" and not case()["consent"]
        key("a")
        s = state()["desk52"]
        assert (s["cabinet"], s["bay"], s["extension"]) == (36, 10, 8)
        assert s["mode"] == "idle" and not s["record"] and s["source"] == "external"
        confirm("8")

    def finish():
        saved = state()
        x = saved["x52"]
        assert x["done"] and x["outcome"] == "lease" and x["at"] is None
        assert x["backShop"] and x["backRoof"] and x["card"] == "fold"
        assert x["local"] and x["outside"] and x["record"] and x["ring"] and not x["early"]
        assert x["offer"] and x["consent"] and x["flower"] == "keep" and x["word"] == "tell"
        assert saved["a"] == prior["a"]
        assert saved["p"]["level"] == saved["lift52"]["level"] == 2
        assert not saved["talk"] and not saved["lift52"]["ride"]
        if campaign:
            payload = raw_state()
        else:
            with p.expect_download() as pending:
                key("p")
            payload = json.loads(pending.value.path().read_text(encoding="utf-8"))
            assert payload["west52"]["x52"] == x
        if os.getenv("SAVE52"):
            dest = Path(os.getenv("SAVE52").format(build=build))
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        key("l")
        resume()
        assert case() == x
        log("Saved both aftermaths. Walking back to Wren")
        key("h")
        visible(root + " footer small", "E · Helm", 140_000)
        key("e")
        assert state()["seated"] and case() == x
        key("e")
        assert not state()["seated"] and state()["p"]["area"] == "boat"
        assert not errors, errors[:3]

    try:
        log("Opening", game, "with", fixture.name)
        p.goto(game.as_uri(), timeout=210_000)
        if campaign:
            resume()
        else:
            with p.expect_file_chooser(timeout=90_000) as pending:
                visible("#ui.intro button[data-key=o]", timeout=85_000)
                key("o")
            pending.value.set_files(fixture)
            visible("#ui.intro button[data-key=e]")
            key("e")
            visible(root + " footer", timeout=80_000)
        p.wait_for_function("slot => !!localStorage.getItem(slot)", arg=slot)
        assert state()["a"] == prior["a"]
        log("V51 history loaded")
        visit("shop")
        shot("shop")
        visible(root + " footer p", captions["slip"])
        # Respect a migrated muted game. Turn sound on through its real key.
        if campaign and raw_state().get("mute15"):
            visible(root + " header button", "Unmute")
            key("m")
            assert not raw_state().get("mute15")
        listen()
        if not campaign:
            key("y")
            visible("#ui header button", "Voice off")
            assert p.evaluate("window.proveSpeech52.muted")
            key("y")
        key("r")
        listen()
        log("Embedded speech and replay passed")
        hear("slip stem counter boiler order dated/1 keep glass dirt bulb")
        assert case()["shop"] and case()["flower"] == "keep"
        visit("office", reload_ride=True)
        shot("eddie")
        hear("door chair first relief number source/2 fold spare wife marry ask trace jack draw")
        assert case()["met"] and case()["card"] == "fold"

        visit("desk")
        dial()
        key("e")
        hear("localKnown housed")
        confirm("7")
        hear("proof ink")
        desk()
        key("x")
        key("5")
        key("e")
        hear("outside breath live")
        confirm("8")
        hear("june introduce kettle/1 tell bloom tellPrice eleven plural list check")
        close_desk()
        assert case()["record"] and case()["ring"] and not case()["early"]
        log("Manual route, date strip, outside feed and first call passed")

        visit("roof")
        hear("wind habit wink answer")
        visible(root + " footer p", captions["rooftest"])
        checks += 1
        for k in "211":
            key(k)
        visible(root + " footer p", captions["rooftest"])
        visible(root + " footer small", "Try again")
        assert not case()["roof"] and case()["at"] == "rooftest"
        for k in "112":
            key(k)
        visible(root + " footer p", captions["roofreply"])
        shot("roof")
        hear("roofreply birds motors reason two wait name")
        assert case()["roof"]
        visit("shop")
        hear("returnShop lamps rings agree eighty pocket gate boots choose rose truth lease sleep signal")
        assert case()["offer"] and not case()["consent"]
        visit("desk")
        call_back()
        hear("consent alone knew under rent proofNews sign want")
        close_desk()
        assert case()["consent"]
        log("Lamp retry, Nell's offer and June's consent passed")

        visit("office")
        hear("hush file ferry extra crossing signed")
        visible(root + " footer p", captions["present"])
        shot("licence")
        hear("present/3 newkey noon blue tape cover callHome ring soap after")
        assert case()["done"] and case()["outcome"] == "lease"
        visit("shop")
        hear("day short here recall")
        assert case()["backShop"] and not case()["backRoof"]
        visit("roof")
        hear("nights paper carbon twin nopen")
        shot("coda")
        finish()
        log("PASS", checks, "spoken cues, licence transfer, both aftermaths and saved progress")
    except Exception:
        if not p.is_closed():
            log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1100:])
            try:
                w = state()
                log("Last saved", w.get("p"), w.get("lift52"), w.get("desk52"), w.get("x52", {}).get("at"))
            except Exception:
                pass
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description="Play The Long Ring with keyboard input.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--campaign", action="store_true", help="Run the High Water migration route.")
    mode.add_argument("--both", action="store_true", help="Run standalone, then campaign.")
    args = parser.parse_args()
    captions = cue_text()
    with sync_playwright() as pw:
        chrome = os.getenv("CHROME_BIN") or ("/tmp/chromium" if Path("/tmp/chromium").is_file() else None)
        browser = pw.chromium.launch(executable_path=chrome, args=[
            "--mute-audio", "--disable-dev-shm-usage", "--in-process-gpu", "--no-sandbox",
            "--use-gl=angle", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        try:
            if not args.campaign:
                proof(browser, captions, False)
            if args.campaign or args.both:
                proof(browser, captions, True)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
