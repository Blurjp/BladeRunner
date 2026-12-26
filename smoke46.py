"""Play Eleven Seconds from a fresh High Water game, using the packaged UI.

GAME46 points to the standalone HTML. The default test lands on C34 and
reopens Lou's first choice. LEGS46=5 follows the full joint-report path.
DRAW_STRIDE46 defaults to 1. For software rendering, increase it to sample
GPU draws while keeping the real game clock and input. SCREENSHOT46 saves
the first choice, or use a literal {scene} in the path for several frames.
"""
from pathlib import Path
from time import monotonic
import os

from playwright.sync_api import sync_playwright


def smoke():
    game = Path(os.getenv("GAME46", "D09.html")).resolve(strict=True)
    stride = int(os.getenv("DRAW_STRIDE46", "1"))
    legs = int(os.getenv("LEGS46", "1"))
    screenshot = os.getenv("SCREENSHOT46", "")
    if stride < 1 or not 1 <= legs <= 5:
        raise ValueError("Use DRAW_STRIDE46 >= 1 and LEGS46 from 1 to 5")
    began = monotonic()
    errors = []

    def log(*msg):
        print(f"[{monotonic()-began:6.1f}s]", *msg, flush=True)

    def fail(message):
        errors.append(message[:1200])
        log("Browser error", errors[-1])

    with sync_playwright() as pw:
        chrome = os.getenv("CHROME_BIN") or ("/tmp/chromium" if Path("/tmp/chromium").is_file() else None)
        browser = pw.chromium.launch(executable_path=chrome, args=[
            "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required",
            "--in-process-gpu", "--use-gl=angle", "--no-sandbox",
            "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        p = browser.new_page(device_scale_factor=float(os.getenv("DPR46", "1")),
                             viewport={"width": int(os.getenv("WIDTH46", "640")),
                                       "height": int(os.getenv("HEIGHT46", "360"))})
        p.on("pageerror", lambda exc: fail(exc.stack or str(exc)))
        p.on("console", lambda msg: fail(msg.text) if msg.type == "error" else None)
        p.set_default_timeout(180_000)
        if stride > 1:
            # Skip only GPU submissions. Never advance the clock or change game state.
            p.add_init_script("""{
                const request = window.requestAnimationFrame.bind(window)
                let frame = 0, stamp = -1, paint = true
                window.requestAnimationFrame = callback => request(t => {
                    if (t !== stamp) {stamp = t; paint = !(frame++ % STRIDE)}
                    callback(t)
                })
                const gl = WebGL2RenderingContext.prototype
                for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
                    const draw = gl[name]
                    gl[name] = function(...args) {
                        if (paint || window.smokeCapture46) return draw.apply(this, args)
                    }
                }
            }""".replace("STRIDE", str(stride)))

        def shot(scene):
            if not screenshot or (scene != "choice" and "{scene}" not in screenshot):
                return
            path = Path(screenshot.replace("{scene}", scene))
            path.parent.mkdir(parents=True, exist_ok=True)
            # Draw continuously during capture, even when a high stride is set.
            if stride > 1:
                p.evaluate("""async () => {
                    window.smokeCapture46 = true
                    for (let i=0; i<2; i++) await new Promise(requestAnimationFrame)
                }""")
            try:
                p.screenshot(path=str(path))
                log("Saved", path)
            finally:
                if stride > 1:
                    p.evaluate("() => { window.smokeCapture46 = false }")

        def visible(selector, text, timeout=180_000):
            p.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]

        key = p.keyboard.press

        def cockpit(text, timeout=360_000):
            visible(".district41 button", text, timeout)

        def line(text):
            visible(".radio46 .voice46 p", text)

        def answer(caption, hotkey="e"):
            visible(".radio46 .answers46 button", caption)
            key(hotkey)

        def flight(code, first=False):
            answer("Pin roof "+code, "f")
            p.wait_for_selector(".radio46", state="detached")
            if first:
                # Press B after the register closes. Inside the register B goes to North Span.
                key("b")
                log("Walking to Nightjar")
                cockpit("Walk aboard", 1_200_000)
                key("e")
                cockpit("Sit down")
                key("e")
            cockpit("Take off")
            key("e")
            # G on foot would take the lift. Wait for the free-flight controls.
            cockpit("Fly to lead")
            visible(".district41 h2", "Free flight")
            key("g")
            cockpit("Stand up")
            log("Approach", code)
            shot("approach-"+code)
            cockpit("Eleven Seconds", 1_200_000)
            visible(".district41 h2", "Pilot seat")
            key("q")
            visible(".radio46 .meta46 small", code)
            visible(".radio46 h2", "Eleven Seconds")
            log("Landed and connected", code)

        try:
            log("Opening", game.name, "draw stride", stride, "legs", legs)
            p.goto(game.as_uri(), timeout=240_000)
            p.locator(".start28").click()
            p.wait_for_selector(".data28")
            key("o")
            p.wait_for_selector(".docket33")
            key("0")
            p.wait_for_selector(".walk39")
            key("k")
            visible(".cases44 button", "Eleven Seconds")
            key("6")
            visible(".radio46 .voice46 b", "Dispatch")
            flight("C34", first=True)
            visible(".radio46 .voice46 b", "Caleb Wren")
            line("Can I borrow eleven seconds")
            answer("Listen")
            line("They change the lens order")
            answer("Listen")
            visible(".radio46 .voice46 b", "Lou Mercer")
            line("The company wants to pay")
            visible(".answers46 button", "Who had the pedals?")
            visible(".answers46 button", "Who else was on board?")
            assert p.locator(".answers46 button").count() == 2
            shot("choice")
            key("Escape")
            cockpit("Eleven Seconds")
            key("q")
            line("The company wants to pay")
            answer("Who had the pedals?", "1")
            line("I can still feel the pedal")
            answer("Listen")
            answer("Take the cabin strip to F03")
            visible(".answers46 button", "Pin roof F03")
            log("Lou's response and the next destination verified")

            if legs >= 2:
                flight("F03")
                answer("Put the recordings side by side")
                visible(".trans46", "0 of 3")
                assert p.locator(".strips46 button").count() == 6
                answer("04.11.10", "2")
                line("A click. Another click.")
                answer("04.11.13", "5")
                line("Two taps on the window")
                answer("Align the recordings", "7")
                for delta in [3, 2, 1]:
                    p.wait_for_selector(f'.trace46[aria-label$=", {delta} seconds"]')
                    key("ArrowLeft")
                p.wait_for_selector('.trace46[aria-label$=", 0 seconds"]')
                shot("sync")
                answer("Play both microphones together")
                answer("The sounds from the window", "2")
                answer("Who signed the shift sheet?", "1")
                answer("Meet Lou at P05")
                visible(".answers46 button", "Pin roof P05")
                log("Matched the two recordings")

            if legs >= 3:
                flight("P05")
                answer("Set main switch to off")
                visible(".dial46 .on46", "01")
                answer("Listen on the lesson line")
                line("A teaspoon rattles")
                shot("monitor")
                answer("Let Lou hear the return")
                answer("Listen")
                answer("Close the lesson dial")
                visible(".dial46", "00")
                answer("Report the silence")
                answer("Why leave it on?", "1")
                answer("Listen")
                answer("Return to C34")
                visible(".answers46 button", "Pin roof C34")
                log("Verified the receiver and the silence")

            if legs >= 4:
                flight("C34")
                answer("Bring Lou onto the channel")
                answer("File the cabin strip", "1")
                visible(".foot46", "Draft")
                answer("Cross it out", "2")
                answer("Ask Lou for an alternative", "3")
                answer("Ask Lucas if he agrees", "1")
                answer("Read the joint request aloud", "1")
                line("Lou and Lucas will demonstrate")
                answer("Sign in my own name", "1")
                visible(".foot46", "Joint check flight")
                shot("report")
                answer("Check for a return call")
                visible(".answers46 button", "Pin roof G30")
                log("Discarded the first draft and filed the joint report")

            if legs >= 5:
                flight("G30")
                visible(".foot46", "Joint check flight")
                visible(".voice46 b", "Lou Mercer")
                answer("Close file")
                p.wait_for_selector(".radio46", state="detached")
                cockpit("Eleven Seconds")
                log("Return call and close verified")
                if os.getenv("CONTINUE47") == "1":
                    from smoke47 import continue47
                    continue47(p, key, visible, cockpit, log)
            assert not errors, errors[:3]
            log("Eleven Seconds PASS")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-900:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
