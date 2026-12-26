"""Native keyboard proof of The Far Wall. Run from V29 after packing Wren54.
    python -u prove54.py
    python -u prove54.py --campaign
    python -u prove54.py --both

Standalone selects 'Two signatures' without fixtures. The campaign reads a
completed V53 campaign export (AFTER53, default /tmp/after53-campaign.json)
once on a clean origin. GAME54, CAMPAIGN54 and CHROME_BIN override binaries.
Set CLOCK54=1 DRAW_STRIDE54=1 to run in real time with every frame painted.
SAVE54=/tmp/after54-{build}.json preserves the real exported payload.
SCREENSHOT54=/tmp/proof54-{build}-{scene}.png captures optional QA frames.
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
    source = "import {wallLines54} from './wall54.mjs';console.log(JSON.stringify(wallLines54))"
    raw = subprocess.check_output(["node", "--input-type=module", "-e", source],
                                  cwd=Path(__file__).resolve().parent)
    return {cue["at"]: cue for cue in json.loads(raw)}


def wren(save):
    return save["sky28"]["cross41"]["fare48"]["wren51"]


def proof(browser, captions, campaign):
    build = "campaign" if campaign else "standalone"
    game = Path(os.getenv("CAMPAIGN54", "D09.html") if campaign else
                os.getenv("GAME54", "Wren54.html")).resolve(strict=True)
    prior = None
    if campaign:
        fixture = Path(os.getenv("AFTER53", "/tmp/after53-campaign.json")).resolve(strict=True)
        old = fixture.read_text(encoding="utf-8")
        prior = wren(json.loads(old))
        assert prior["a"]["done"] and prior["x52"]["done"] and prior["active"]
        assert prior["p"]["area"] == "boat" and prior["b"]["dock"] == "west" and prior["seated"]
    slot = "ebb09en54" if campaign else "ebb-west-54-e1"
    root = ":is(.reach51,.reach53,.reach54)" if campaign else "#ui"
    stride = int(os.getenv("DRAW_STRIDE54", "480"))
    clock = float(os.getenv("CLOCK54", "10"))
    if stride < 1 or not 1 <= clock <= 16:
        raise ValueError("Expected positive DRAW_STRIDE54, 1..16 CLOCK54")
    screenshots = os.getenv("SCREENSHOT54", "")
    scenes = set(os.getenv("SCENES54", "intro,west,approach,landing").split(","))
    restart = os.getenv("RESUME54", "1") != "0"
    bank = json.loads(Path("audio54.json").read_text()) if Path("audio54.json").is_file() else {}
    heard = set()
    start = monotonic()
    errors = []
    checks = 0

    def log(*args):
        print(f"[{build} {monotonic()-start:6.1f}s]", *args, flush=True)

    def error(text):
        errors.append(text[:1200])
        log("Browser error", errors[-1])

    context = browser.new_context(device_scale_factor=float(os.getenv("DPR54", "1")),
                                  viewport={"width": int(os.getenv("WIDTH54", "960")),
                                            "height": int(os.getenv("HEIGHT54", "540"))})
    p = context.new_page()
    p.set_default_timeout(30_000)
    p.on("pageerror", lambda e: error(e.stack or str(e)))
    p.on("console", lambda m: error(m.text) if m.type == "error" else None)
    if campaign:
        # Supply the exact historical export once on this clean origin. A
        # reload must recover the real new slot, never seed it from a fixture.
        p.add_init_script("if(!localStorage.getItem('ebb09en54') && !localStorage.getItem('ebb09en53'))"
                          "localStorage.setItem('ebb09en53'," + json.dumps(old) + ");")
    p.add_init_script("""{
        const play=HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play=function(...args){
            if(this.src.startsWith('data:audio/mpeg')){
                window.proveSpeech54=this
                window.provePlays54=(window.provePlays54||0)+1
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
                    if(paint||window.proveCapture54)return draw.apply(this,args)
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
                window.proveCapture54=true
                for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
            }""")
            p.screenshot(path=str(path))
        finally:
            p.evaluate("window.proveCapture54=false")

    def raw_state():
        raw = p.evaluate("slot=>localStorage.getItem(slot)", slot)
        assert raw, "Missing save in " + slot
        return json.loads(raw)

    def state():
        save = raw_state()
        return wren(save) if campaign else save

    def case():
        return state()["pool54"]

    def caption(cue):
        if cue == "align" and case()["errors"]:
            visible(root + " footer button", "Align for me")
            return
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
            const audio=window.proveSpeech54
            return window.provePlays54>before && audio && !audio.error && !audio.muted &&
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
        assert saved["talk"] and saved["pool54"]["at"] == cue
        p.reload(timeout=210_000)
        resume()
        caption(cue)
        restored = state()
        for component in ("p", "a", "x52", "orchard53", "pool54", "talk"):
            assert saved[component] == restored[component], component
        log("Reloaded live dialogue and V53 history from the V54 slot")

    def preserve():
        current = state()
        assert not current["talk"] and current["seated"] and current["b"]["dock"] == "west"
        assert current["p"]["area"] == "boat" and current["to"] == "home"
        assert current["pool54"]["swim"] and current["pool54"]["outcome"] == "relay"
        assert current["a"] == prior["a"] and current["x52"] == prior["x52"]
        with p.expect_download(timeout=60_000) as pending:
            key("p")
        payload = json.loads(pending.value.path().read_text(encoding="utf-8"))
        exported = wren(payload) if campaign else payload["west54"]
        for component in ("p", "a", "x52", "orchard53", "pool54", "seated"):
            assert current[component] == exported[component], component
        if os.getenv("SAVE54"):
            dest = Path(os.getenv("SAVE54").format(build=build))
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        key("l")
        resume()
        assert case() == current["pool54"] and state()["seated"]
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
            visible(root + " footer button", "Auto to Orchard Rise", 120_000)
            key("g")
            key("e")
            location("orchard")
        else:
            visible("#ui.intro button[data-key='3']", "Two signatures", 120_000)
            shot("intro")
            key("3")
            visible("#ui.intro button[data-key=e]", "Continue at Orchard Rise")
            key("e")
            visible(root + " footer", timeout=90_000)
            prior = state()
        assert prior["orchard53"]["outcome"] == "coSign"
        visit("Penny gate")
        listen("coins")
        hear("coins")
        listen("dial")
        hear("dial wrong pair")
        listen("junior")
        hear("junior")
        visit("Pool café")
        listen("line")
        n = p.evaluate("window.provePlays54")
        key("r")
        listen("line", n)
        hear("line listened names son saw tide drown bad husband wake hate glance watch thumb phrase")
        visit("Clock room")
        hear("clocks")
        caption("align")
        key("e")
        visible(root + " footer button", "Align for me")
        for i in [15,30]:
            key("ArrowLeft")
            assert case()["offset"] == -i
        if not campaign:
            reload_at("align")
            assert case()["offset"] == -30 and case()["errors"] == 1
        for i in [45,60]:
            key("ArrowLeft")
            assert case()["offset"] == -i
        visible(root + " footer small", "Lowmere THU 23:52")
        shot("pin")
        key("e")
        hear("fit twin reverse answerCall")
        log("Corrected a rejected punch across midnight")
        visit("Lane four")
        hear("edge")
        caption("knock")
        key("2")
        key("1")
        assert case()["missed"] and case()["taps"] == "t"
        key("Escape")
        assert not state()["talk"]
        key("e")
        caption("knock")
        key("1")
        key("2")
        listen("knockBack")
        hear("knockBack notHer lineman")
        if campaign:
            reload_at("privacy")
        hear("privacy/1 shut spare job limit who shoe pillow mind laugh bill question/1 own speaker paper sorry ago")
        log("Lane signal, resumed call and both sides of the conversation passed")
        visit("Pool café")
        hear("turn debt price annul choose/3 back")
        visit("Penny gate")
        hear("visit clue")
        visit("Pool café")
        hear("double steps list class plan one volunteer heWill sheWill choose/3 relay relayWord")
        visit("Lane four")
        hear("together hear")
        visit("Penny gate")
        hear("door blank child")
        assert case()["done"] and not case()["swim"]
        key("k")
        visible(root, "The fare")
        key("k")
        visit("Grafting table")
        hear("garden key grown chair pierLease thanked rope room/1 sit try")
        visit("Lane four")
        hear("pale feet touch splash")
        assert case()["swim"] and case()["help"] == "sit"
        key("h")
        visible(root + " footer small", "E · Helm", 165_000)
        key("e")
        visible(root + " footer button", "Auto to West Pier")
        key("g")
        location("west",True)
        preserve()
        assert heard == {"June Price", "Rosa Flint", "Eli", "Eddie Bell", "Leon Flint"}
        log("PASS", checks, "captions,", len(heard), "verified speakers, relay, One Shoe, return, export")
    except Exception:
        if not p.is_closed():
            log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1100:])
            try:
                w = state()
                log("Last saved", w.get("p"), w.get("b", {}).get("dock"), w.get("pool54", {}).get("at"))
            except Exception:
                pass
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description="Play The Far Wall with keyboard input.")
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
