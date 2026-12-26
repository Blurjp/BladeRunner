"""Native keyboard proof of Dry Weight. Run from V29 after packing Wren53.
    python -u prove53.py
    python -u prove53.py --campaign
    python -u prove53.py --both

Standalone selects 'The day key' without fixtures. The campaign reads a
completed V52 campaign export (AFTER52, default /tmp/after52-campaign.json)
once on a clean origin. GAME53, CAMPAIGN53 and CHROME_BIN override binaries.
Set CLOCK53=1 DRAW_STRIDE53=1 to run in real time with every frame painted.
SAVE53=/tmp/after53-{build}.json preserves the real exported payload.
SCREENSHOT53=/tmp/proof53-{build}-{scene}.png captures optional QA frames.
No narrative, player or vessel state is set through Javascript.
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
    source = "import {script53} from './weight53.mjs';console.log(JSON.stringify(script53()))"
    raw = subprocess.check_output(["node", "--input-type=module", "-e", source],
                                  cwd=Path(__file__).resolve().parent)
    return {cue["at"]: cue for cue in json.loads(raw)}


def wren(save):
    return save["sky28"]["cross41"]["fare48"]["wren51"]


def proof(browser, captions, campaign):
    build = "campaign" if campaign else "standalone"
    game = Path(os.getenv("CAMPAIGN53", "D09.html") if campaign else
                os.getenv("GAME53", "Wren53.html")).resolve(strict=True)
    prior = None
    if campaign:
        fixture = Path(os.getenv("AFTER52", "/tmp/after52-campaign.json")).resolve(strict=True)
        old = fixture.read_text(encoding="utf-8")
        prior = wren(json.loads(old))
        assert prior["a"]["done"] and prior["x52"]["done"] and prior["active"]
        assert prior["p"]["area"] == prior["b"]["dock"] == "west"
    slot = "ebb09en53" if campaign else "ebb-west-53-e1"
    root = ":is(.reach51,.reach52,.reach53)" if campaign else "#ui"
    stride = int(os.getenv("DRAW_STRIDE53", "480"))
    clock = float(os.getenv("CLOCK53", "10"))
    if stride < 1 or not 1 <= clock <= 16:
        raise ValueError("Expected positive DRAW_STRIDE53, 1..16 CLOCK53")
    screenshots = os.getenv("SCREENSHOT53", "")
    scenes = set(os.getenv("SCENES53", "intro,west,approach,landing").split(","))
    restart = os.getenv("RESUME53", "1") != "0"
    bank = json.loads(Path("audio53.json").read_text()) if Path("audio53.json").is_file() else {}
    heard = set()
    start = monotonic()
    errors = []
    checks = 0

    def log(*args):
        print(f"[{build} {monotonic()-start:6.1f}s]", *args, flush=True)

    def error(text):
        errors.append(text[:1200])
        log("Browser error", errors[-1])

    context = browser.new_context(device_scale_factor=float(os.getenv("DPR53", "1")),
                                  viewport={"width": int(os.getenv("WIDTH53", "960")),
                                            "height": int(os.getenv("HEIGHT53", "540"))})
    p = context.new_page()
    p.set_default_timeout(30_000)
    p.on("pageerror", lambda e: error(e.stack or str(e)))
    p.on("console", lambda m: error(m.text) if m.type == "error" else None)
    if campaign:
        # Supply the exact historical export once on this clean origin. A
        # reload must recover the real new slot, never seed it from a fixture.
        p.add_init_script("if(!localStorage.getItem('ebb09en53') && !localStorage.getItem('ebb09en52'))"
                          "localStorage.setItem('ebb09en52'," + json.dumps(old) + ");")
    p.add_init_script("""{
        const play=HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play=function(...args){
            if(this.src.startsWith('data:audio/mpeg')){
                window.proveSpeech53=this
                window.provePlays53=(window.provePlays53||0)+1
            }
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
                    if(paint||window.proveCapture53)return draw.apply(this,args)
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
                window.proveCapture53=true
                for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
            }""")
            p.screenshot(path=str(path))
        finally:
            p.evaluate("window.proveCapture53=false")

    def raw_state():
        raw = p.evaluate("slot=>localStorage.getItem(slot)", slot)
        assert raw, "Missing save in " + slot
        return json.loads(raw)

    def state():
        save = raw_state()
        return wren(save) if campaign else save

    def case():
        return state()["orchard53"]

    def caption(cue):
        line = captions[cue]
        visible(root + " footer p", line["text"])
        visible(root + " header h2", line["speaker"])

    def hear(sequence):
        nonlocal checks
        for item in sequence.split():
            cue, _, choice = item.partition("/")
            caption(cue)
            checks += 1
            key(choice or "e")

    def listen(cue, before=0):
        caption(cue)
        clip = bank.get(captions[cue]["text"])
        # Wait for a native media element to advance, and match a slice
        # beyond the common MP3 header against the shipped voice stem.
        sample = clip[0][1392:1944] if clip else ""
        p.wait_for_function("""([sample,before]) => {
            const audio=window.proveSpeech53
            return window.provePlays53>before && audio && !audio.error && !audio.muted &&
                audio.currentTime>.05 && audio.src.includes(sample)
        }""", arg=[sample, before], timeout=18_000)
        heard.add(captions[cue]["speaker"])

    def resume():
        if campaign:
            visible(".start28", "Resume", 180_000).click(timeout=180_000)
        else:
            visible("#ui.intro button[data-key=e]", "Resume", 75_000)
            key("e")
        visible(root + " footer", timeout=180_000)

    def location(place, seated=False):
        p.wait_for_function("""([slot,main,dock,seated])=>{
            const save=JSON.parse(localStorage.getItem(slot))
            const w=main?save?.sky28?.cross41?.fare48?.wren51:save
            return w?.b?.dock===dock && w?.seated===seated
        }""", arg=[slot, campaign, place, seated], timeout=155_000)
        w = state()
        assert not w["b"]["auto"] and w["p"]["area"] == "boat"

    def visit(label):
        log("Walking to", label)
        key("g")
        visible(root + " footer small", "E · " + label, 165_000)
        key("e")
        w = state()
        assert w["talk"] and w["p"]["area"] == w["b"]["dock"] == "orchard", w["p"]
        assert not w["seated"] and not w["lift52"]["ride"]

    def reload_at(cue):
        if not restart:
            return
        caption(cue)
        key("l")
        visible(".start28" if campaign else "#ui.intro", "Resume", 140_000)
        saved = state()
        assert saved["talk"] and saved["orchard53"]["at"] == cue
        p.reload(timeout=210_000)
        resume()
        caption(cue)
        restored = state()
        for component in ("p", "a", "x52", "orchard53", "talk"):
            assert saved[component] == restored[component], component
        log("Reloaded live dialogue and V52 history from the V53 slot")

    def manual_scale():
        nonlocal checks
        caption("weigh")
        checks += 1
        key("e")
        visible(root + " footer small", "Extra weight 12 g")
        assert case()["zero"]
        key("e")
        visible(root + " footer p", "Try again.")
        visible(root + " footer button", "Subtract the stones")
        for digit in range(13, 19):
            key("ArrowRight")
            visible(root + " footer small", "Extra weight " + str(digit) + " g")
        key("e")
        caption("thirty")

    def preserve():
        current = state()
        assert not current["talk"] and current["seated"] and current["b"]["dock"] == "west"
        assert current["p"]["area"] == "boat" and current["to"] == "home"
        assert current["orchard53"]["coda"] and current["orchard53"]["outcome"] == "coSign"
        assert current["a"] == prior["a"] and current["x52"] == prior["x52"]
        with p.expect_download(timeout=60_000) as pending:
            key("p")
        payload = json.loads(pending.value.path().read_text(encoding="utf-8"))
        exported = wren(payload) if campaign else payload["west53"]
        for component in ("p", "a", "x52", "orchard53", "seated"):
            assert current[component] == exported[component], component
        if os.getenv("SAVE53"):
            dest = Path(os.getenv("SAVE53").format(build=build))
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        key("l")
        resume()
        assert case() == current["orchard53"] and state()["seated"]
        assert not errors, errors[:3]

    try:
        log("Opening", game)
        p.goto(game.as_uri(), timeout=210_000)
        if campaign:
            resume()
            p.wait_for_function("slot => !!localStorage.getItem(slot)", arg=slot, timeout=60_000)
            assert state()["x52"] == prior["x52"] and state()["a"] == prior["a"]
            if raw_state().get("mute15"):
                visible(root + " header button", "Unmute")
                key("m")
                assert not raw_state().get("mute15")
            key("5")
            visible(root + " footer small", "E · Helm", 165_000)
            key("e")
        else:
            visible("#ui.intro button[data-key='3']", "The day key", 120_000)
            shot("intro")
            key("3")
            visible("#ui.intro button[data-key=e]", "Continue aboard Wren")
            key("e")
            visible(root + " footer", timeout=90_000)
            prior = state()
            assert prior["x52"]["outcome"] == "lease"
        visible(root + " footer small", "Moored at West Pier")
        visible(root + " footer button", "Auto to Orchard Rise")
        assert state()["to"] == "orchard" and state()["seated"]
        log("At the wheel on West Pier")
        shot("west")
        key("g")
        visible(root + " footer small", "Automatic crossing")
        key("e")
        voyage = state()
        assert not voyage["seated"] and voyage["b"]["auto"] == "orchard"
        assert voyage["p"]["area"] == "boat" and not voyage["b"]["dock"]
        shot("approach")
        location("orchard")
        visible(root + " footer button", "Dry Room")
        shot("landing")
        log("Docked at Orchard Rise as a passenger")

        visit("Dry Room")
        listen("pot")
        if not campaign:
            key("y")
            visible("#ui header button", "Voice off")
            assert p.evaluate("window.proveSpeech53.muted")
            key("y")
        n = p.evaluate("window.provePlays53")
        key("r")
        listen("pot", n)
        log("V53 embedded speech and replay passed")
        hear("pot bunks borrowed mark sleeve")
        origin = "found" if prior["x52"]["backRoof"] else "first"
        listen(origin)
        hear(origin + " brass storeTip")
        assert case()["bunks"] and not state()["talk"]
        visit("Stock & Scion")
        hear("seed")
        manual_scale()
        hear("thirty heavy/1 leave ask")
        assert case()["packet"] == "leave" and case()["zero"]
        key("k")
        visible(".notes51" if campaign else "#ui .notes", "The packet weighs 30 g.")
        key("k")
        log("Scale retry, manual weight, seal and notebook passed")
        visit("Grafting table")
        reload_at("firstVisit")
        listen("firstVisit")
        hear("firstVisit")
        x = prior["x52"]
        hear({"stay": "visitStay", "boat": "visitBoat", "lease": "visitLease"}[x["outcome"]])
        if x["flower"] == "keep":
            hear("flower")
        greeting = ("honest" if x["word"] == "copy" else "tell") if x["record"] else (
            "private" if x["ring"] else "cold")
        hear(greeting)
        hear("disc cup class thursday deep history spare time years sealed help")
        assert case()["heard"] and case()["seen"]
        visit("Motor house")
        listen("phone")
        hear("phone hello")
        caption("friend")
        key("Escape")
        assert not state()["talk"] and case()["at"] == "friend"
        visible(root + " footer button", "Resume")
        key("e")
        hear("friend/1 listen count basket who me memory lie alone cost correct wish openFile evidence witness")
        visible(root + " footer button", "Visit June before deciding.")
        hear("decide/3 hold")
        assert case()["invited"] and case()["approach"] == "listen" and not case()["outcome"]
        log("Interrupted call and decision deferral passed")
        visit("Grafting table")
        hear("adult last consent rain promise")
        listen("kettle")
        hear("kettle mum")
        assert case()["witness"] and not case()["outcome"]
        visit("Motor house")
        visible(root + " footer button", "File both statements.")
        hear("decide/3 coSign filed")
        assert case()["outcome"] == "coSign" and not case()["coda"]
        visit("Dry Room")
        hear("bunkBoth carbon late clock")
        assert case()["coda"] and not state()["talk"]
        log("Returning to Wren")
        key("h")
        visible(root + " footer small", "E · Helm", 165_000)
        key("e")
        visible(root + " footer button", "Auto to West Pier")
        assert state()["seated"] and state()["to"] == "west"
        key("g")
        visible(root + " footer small", "Automatic crossing")
        location("west", True)
        preserve()
        assert heard == {"June Price", "Rosa Flint", "Eli", "Eddie Bell", "Nell Price"}
        log("PASS", checks, "captions,", len(heard), "verified speakers, co-signature, coda, return, export")
    except Exception:
        if not p.is_closed():
            log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1100:])
            try:
                w = state()
                log("Last saved", w.get("p"), w.get("b", {}).get("dock"), w.get("orchard53", {}).get("at"))
            except Exception:
                pass
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description="Play Dry Weight with keyboard input.")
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
