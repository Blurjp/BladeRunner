"""Start The Long Ring on a new campaign save, verify Eddie and resume.

Run in V29 with python -u entry52.py. Defaults to D09.html, DPR .42,
accelerated campaign time and sampled WebGL draws. Set CLOCK52=1
and DRAW_STRIDE52=1 for full speed rendering. No prior save is injected.
"""
import json
import os
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright
from prove52 import cue_text


def smoke():
    game = Path(os.getenv("CAMPAIGN52", "D09.html")).resolve(strict=True)
    clock = float(os.getenv("CLOCK52", "12"))
    stride = int(os.getenv("DRAW_STRIDE52", "650"))
    if not 1 <= clock <= 16 or stride < 1:
        raise ValueError("Expected positive DRAW_STRIDE52, 1..16 CLOCK52")
    cues = cue_text()
    start = monotonic()
    errors = []

    def log(*args):
        print(f"[{monotonic() - start:6.1f}s]", *args, flush=True)

    def fail(message):
        errors.append(message[:1200])
        log("Browser error", errors[-1])

    with sync_playwright() as pw:
        chrome = os.getenv("CHROME_BIN") or ("/tmp/chromium" if Path("/tmp/chromium").is_file() else None)
        browser = pw.chromium.launch(executable_path=chrome, args=[
            "--mute-audio", "--disable-dev-shm-usage", "--in-process-gpu", "--no-sandbox",
            "--use-gl=angle", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        context = browser.new_context(device_scale_factor=float(os.getenv("DPR52", ".42")),
                                      viewport={"width": 896, "height": 504})
        p = context.new_page()
        p.on("pageerror", lambda e: fail(e.stack or str(e)))
        p.on("console", lambda m: fail(m.text) if m.type == "error" else None)
        p.add_init_script("""{
            const now=performance.now.bind(performance), start=now()
            if(SCALE>1)performance.now=()=>start+(now()-start)*SCALE
            if(STRIDE>1){
                const request=window.requestAnimationFrame.bind(window)
                let frame=0,stamp=null,paint=true
                window.requestAnimationFrame=fn=>request(t=>{
                    if(t!==stamp){stamp=t;paint=!(frame++%STRIDE)}
                    fn(t)
                })
                const gl=WebGL2RenderingContext.prototype
                for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
                    const draw=gl[name]
                    gl[name]=function(...args){if(paint)return draw.apply(this,args)}
                }
            }
        }""".replace("SCALE", str(clock)).replace("STRIDE", str(stride)))
        key = p.keyboard.press

        def visible(selector, text="", timeout=24_000):
            assert not errors, errors[:3]
            el = p.locator(selector)
            if text:
                el = el.filter(has_text=text)
            el.first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]
            return el.first

        def fare():
            raw = p.evaluate("localStorage.getItem('ebb09en52')")
            assert raw, "No campaign save"
            return json.loads(raw)["sky28"]["cross41"]["fare48"]

        def wren():
            return fare()["wren51"]

        def hear(at, choice="e"):
            visible(".reach51 footer p", cues[at])
            key(choice)

        try:
            log("Fresh High Water start", game.name)
            p.goto(game.as_uri(), timeout=240_000)
            launch = visible(".start28", "High Water", 180_000)
            assert "resume" not in launch.inner_text().lower()
            visible(".start28", "The Long Ring")
            launch.click(timeout=120_000)
            visible(".data28", timeout=120_000)
            key("o")
            visible(".docket33")
            key("0")
            visible(".walk39", timeout=120_000)
            key("k")
            visible(".cases44 button", "West Pier")
            key("9")
            visible(".jump50 h2", "Chapter start")
            visible(".jump50 button", "West Pier · The night crew")
            key("8")
            visible(".jump50 button.active44", "West Pier · The night crew")
            visible(".jump50 button", "Walk to Bay 2")
            assert fare() is None
            key("g")
            log("Walking from Station Six to Bay 2")
            visible(".jump50 button", "Start The Long Ring", 240_000)
            visible(".jump50 h2", "The Long Ring")
            visible(".jump50 main", "signed for a second cot")
            assert fare() is None
            key("8")
            visible(".reach51 header", "The Long Ring", 120_000)
            visible(".reach51 header h2", "Ward Seven")
            visible(".reach51 footer small", "Take the ace to Eddie")
            f = fare()
            w = f["wren51"]
            assert w["active"] and w["p"]["area"] == w["b"]["dock"] == "west"
            assert f["under49"]["room50"]["verdict"] == "boat"
            assert w["prior"]["guide"] == "tomas" and w["prior"]["verdict"] == "boat"
            a = w["a"]
            assert a["done"] and a["outcome"] == "relief" and a["chair"] and a["shift"] == 12
            assert a["window"] and a["locker"] and a["light"] == 4
            assert not w["x52"]["met"] and w["x52"]["log"] == []
            log("Ward Seven, the night crew and the second cot verified")
            key("k")
            visible(".notes51 h2", "The Long Ring")
            visible(".notes51 li", "Six nights for Iris")
            visible(".notes51 li", "36 · 10 · 8")
            key("k")
            visible(".reach51 footer button", "Eddie Bell")
            key("2")
            visible(".reach51 footer small", "E · Eddie Bell", 150_000)
            key("e")
            visible(".reach51 header h2", "Eddie Bell")
            assert wren()["p"]["level"] == wren()["lift52"]["level"] == 1
            for cue in ("door", "chair", "first"):
                hear(cue)
            visible(".reach51 footer p", cues["relief"])
            key("Escape")
            visible(".reach51 footer small", "E · Eddie Bell")
            paused = wren()
            assert paused["x52"]["at"] == "relief" and not paused["talk"]
            log("Eddie recognised the chair and the relief receipt")
            key("Escape")
            visible(".radio50:not(.reach51) button", "Resume Wren", 120_000)
            assert not wren()["active"]
            key("f")
            visible(".reach51 header", "The Long Ring", 120_000)
            visible(".reach51 footer small", "E · Eddie Bell")
            assert wren()["active"] and wren()["x52"] == paused["x52"]
            key("e")
            hear("relief")
            hear("number")
            hear("source", "2")
            for cue in ("fold", "spare", "wife", "marry", "ask", "trace", "jack", "draw"):
                hear(cue)
            visible(".reach51 footer small", "Set the dials")
            done = wren()
            assert done["x52"]["met"] and done["x52"]["card"] == "fold"
            assert done["a"] == a and not done["talk"]
            key("l")
            visible(".start28", "Resume", 120_000).click(timeout=120_000)
            visible(".reach51 header", "The Long Ring", 120_000)
            visible(".reach51 footer small", "Set the dials")
            assert wren()["x52"] == done["x52"]
            assert not errors, errors[:3]
            log("PASS · Fresh chapter start, Eddie, North Apron return and campaign resume")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
