"""Start The Far Wall in a fresh campaign and test every receipt before committing.

Run in V29 with python -u entry54.py. Defaults to D09.html, DPR .42,
accelerated campaign time and sampled WebGL draws. Set CLOCK54=1
and DRAW_STRIDE54=1 for full speed rendering. No prior save is injected.
"""
import json
import os
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright


def smoke(slot="ebb09en54", follow_up=None):
    game = Path(os.getenv("CAMPAIGN54", "D09.html")).resolve(strict=True)
    clock = float(os.getenv("CLOCK54", "12"))
    stride = int(os.getenv("DRAW_STRIDE54", "650"))
    if not 1 <= clock <= 16 or stride < 1:
        raise ValueError("Expected positive DRAW_STRIDE54, 1..16 CLOCK54")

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
        context = browser.new_context(device_scale_factor=float(os.getenv("DPR54", ".42")),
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
            raw = p.evaluate("k=>localStorage.getItem(k)", slot)
            assert raw, "No campaign save"
            return json.loads(raw)["sky28"]["cross41"]["fare48"]

        def wren():
            return fare()["wren51"]

        try:
            log("Fresh High Water start", game.name)
            p.goto(game.as_uri(), timeout=240_000)
            launch = visible(".start28", "High Water", 180_000)
            assert "resume" not in launch.inner_text().lower()
            visible(".start28", "The Far Wall")
            launch.click(timeout=120_000)
            visible(".data28", timeout=120_000)
            key("o")
            visible(".docket33")
            key("0")
            visible(".walk39", timeout=120_000)
            key("k")
            visible(".cases44 button", "Lark Baths")
            key("9")
            visible(".jump50 h2", "Chapter start")
            visible(".jump50 button", "Lark Baths")
            key("0")
            visible(".jump50 h2", "The Far Wall")
            for i, label in enumerate(["The correction", "The hearing", "Two signatures"], 1):
                key(str(i))
                visible(".jump50 button.active44", label)
                assert fare() is None
            key("z")
            visible(".jump50 h2", "Chapter start")
            key("0")
            key("3")
            key("g")
            visible(".jump50 button", "Start The Far Wall", 240_000)
            visible(".jump50 main", "sat with Kit")
            assert fare() is None
            log("All histories previewed. No save changed before boarding.")
            key("8")
            visible(".reach51 footer button", "Penny gate", 120_000)
            w = wren()
            assert w["x52"]["outcome"] == "lease" and w["a"]["outcome"] == "relief"
            assert not w["seated"] and w["p"]["area"] == "orchard"
            assert w["orchard53"]["outcome"] == "coSign" and not w.get("pool54")
            key("l")
            visible(".start28", "Resume", 120_000).click(timeout=120_000)
            visible(".reach51 footer button", "Penny gate", 120_000)
            assert wren()["x52"] == w["x52"]
            assert not errors, errors[:3]
            log("PASS · Bay 2, Bridge Street and the new chapter save")
            if follow_up:
                follow_up(p, visible, key, wren, log)
                assert not errors, errors[:3]
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
