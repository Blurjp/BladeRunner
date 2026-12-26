"""Play Room Tone from the Station Six casebook with real keyboard input.

Run python smoke50.py. The shortcut uses Tomas and the flooded kitchen.
Optional GAME48, CHROME_BIN, WIDTH48, HEIGHT48, DPR48, DRAW_STRIDE48
(default 180), CLOCK48 (default 4), RESUME48=0 to skip the default reload,
and SCREENSHOT48=/tmp/room-{scene}.png. For real-time full rendering set
DRAW_STRIDE48=1 CLOCK48=1. No game state is injected.
"""
import os
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright


def smoke():
    game = Path(os.getenv("GAME48", "D09.html")).resolve(strict=True)
    stride = int(os.getenv("DRAW_STRIDE48", "180"))
    clock = float(os.getenv("CLOCK48", "4"))
    shots = os.getenv("SCREENSHOT48", "")
    if stride < 1 or not 1 <= clock <= 16:
        raise ValueError("Expected positive DRAW_STRIDE48, 1..16 CLOCK48")
    start = monotonic()
    errors = []

    def log(*args):
        print(f"[{monotonic()-start:6.1f}s]", *args, flush=True)

    def error(text):
        errors.append(text[:1200])
        log("Browser error", errors[-1])

    with sync_playwright() as pw:
        chrome = os.getenv("CHROME_BIN") or ("/tmp/chromium" if Path("/tmp/chromium").is_file() else None)
        browser = pw.chromium.launch(executable_path=chrome, args=[
            "--mute-audio", "--disable-dev-shm-usage", "--in-process-gpu", "--no-sandbox",
            "--use-gl=angle", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        p = browser.new_page(device_scale_factor=float(os.getenv("DPR48", "1")),
                             viewport={"width": int(os.getenv("WIDTH48", "640")),
                                       "height": int(os.getenv("HEIGHT48", "360"))})
        p.on("pageerror", lambda e: error(e.stack or str(e)))
        p.on("console", lambda m: error(m.text) if m.type == "error" else None)
        p.set_default_timeout(240_000)
        if stride > 1 or clock > 1:
            # Keep the normal simulation loop, including its frame-time cap.
            # Sample GL draw calls on software renderers. Never call a game API.
            p.add_init_script("""{
                if (SCALE > 1) {
                    const now = performance.now.bind(performance), start = now()
                    performance.now = () => start + SCALE * (now()-start)
                }
                if (STRIDE > 1) {
                    const request = window.requestAnimationFrame.bind(window)
                    let n=0, stamp=-1, paint=true
                    window.requestAnimationFrame = f => request(t => {
                        if (t !== stamp) {stamp=t;paint=!(n++ % STRIDE)}
                        f(t)
                    })
                    const gl = WebGL2RenderingContext.prototype
                    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
                        const draw = gl[name]
                        gl[name] = function(...args) {
                            if (paint || window.smokeCapture48) return draw.apply(this,args)
                        }
                    }
                }
            }""".replace("STRIDE", str(stride)).replace("SCALE", str(clock)))

        def shot(scene):
            if not shots or ("{scene}" not in shots and scene != "scope"):
                return
            path = Path(shots.replace("{scene}", scene))
            path.parent.mkdir(parents=True, exist_ok=True)
            try:
                p.evaluate("""async () => {
                    window.smokeCapture48=true
                    for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
                }""")
                p.screenshot(path=str(path))
            finally:
                p.evaluate("window.smokeCapture48=false")

        key = p.keyboard.press

        def visible(selector, text, timeout=12_000):
            p.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]

        def words(text):
            visible(".radio50 footer p", text)

        def title(text):
            visible(".radio50 h2", text)

        def caption(text):
            visible(".radio50 footer > small", text)

        def act(button, k="e"):
            visible(".radio50 .legs48 button:enabled", button)
            key(k)

        def hear(*lines):
            for line in lines:
                words(line)
                act("Listen")

        def visit(label, where, k="g"):
            # Wait for the arrival caption, not a button carrying the same
            # name as the destination while the player is still far away.
            act(label, k)
            log("Walking to", where)
            visible(".radio50.quay48 footer > small", "E · "+where, 420_000)
            act("Talk to Ellis" if where == "Ellis Ward" else "Examine")
            p.wait_for_selector(".radio50.spoken49", timeout=12_000)

        def offset(clicks):
            visible(".mix50 .second50 span", f"+{clicks*.25:.2f} s")

        def heights():
            # Read the visible waveform marks only. The same puzzle should
            # remain legible when the player has disabled the soundtrack.
            rows = p.locator(".mix50 .soundRow50")
            assert rows.count() == 2
            marks = [rows.nth(i).locator("rect").evaluate_all(
                "(bars) => bars.map(n => Number(n.getAttribute('height')))") for i in range(2)]
            for row in marks:
                assert len(row) == 96 and min(row) > 0 and max(row) > 45
            return marks

        def wrong_way(hint):
            act("Check")
            words(hint)
            title("Compare receipts")
            assert p.locator(".mix50 button").filter(has_text="Keep this alignment").count() == 0

        try:
            log("Opening", game.name, "draw stride", stride, "clock", clock)
            p.goto(game.as_uri(), timeout=300_000)
            p.locator(".start28").click()
            p.wait_for_selector(".data28")
            key("o")
            p.wait_for_selector(".docket33")
            key("0")
            p.wait_for_selector(".walk39")
            key("k")
            visible(".cases44 button", "Room Tone")
            key("9")
            visible(".jump50 h2", "Room Tone")
            visible(".jump50 button", "Mika Frost")
            visible(".jump50 button", "Tomas Vega")
            key("2")
            visible(".jump50 button.active44", "Tomas Vega")
            visible(".jump50 button", "Walk to Bay 2")
            shot("ticket")
            key("g")
            log("Walking to Bay 2")
            visible(".jump50 button", "Start Room Tone", 480_000)
            visible(".jump50 main", "Tomas Vega")
            visible(".jump50 main", "kitchen is flooded")
            key("8")
            visible(".radio50.quay48 h2", "North Apron", 420_000)
            if "unmute" not in p.locator(".radio50 header").inner_text().lower():
                key("m")
            visible(".radio50 header button", "Unmute")
            caption("Meet Ellis at the footbridge")
            shot("apron")
            visit("Ellis Ward", "Ellis Ward")
            title("Ellis Ward")
            words("June says we can go home")
            shot("ellis")
            hear("June says we can go home", "tomatoes")
            words("Walk the last bit")
            act("Walk two steps")
            hear("little squeak", "feet were on the ground", "twenty years ago", "cutlery drawer")
            title("Tomas Vega")
            hear("rinse at Mercy is cold", "rescue ferries", "where were you")
            words("pillowcase")
            act("Listen to the receipt")
            words("my daughter on the boats")
            act("Ask about the second slip")
            hear("Let me hear", "tape is in Three")
            words("tide book out of Six")
            act("Ask Iris yourself", "2")
            hear("ask her myself", "night boat")
            act("Look inside the six homes")
            words("Homes visited 0 / 6")
            log("Hunting for the receipts")

            visit("Bread", "05 · Bread", "5")
            words("Bread tins")
            shot("bread")
            act("Turn the recipe over")
            hear("bake a loaf")
            words("engine room on the back")
            act("Copy the number")
            words("Homes visited 1 / 6")
            words("Tape missing / Tide book missing")

            visit("Tide book", "06 · Tide book", "6")
            words("clock’s stopped")
            act("Check the last page")
            hear("Six of us signed")
            words("I want to hear those receipts")
            shot("book")
            act("Take the book")
            words("Homes visited 2 / 6")
            words("Tape missing / Tide book found")

            visit("03 · Tape", "03 · Tape")
            words("two reels")
            shot("tape")
            act("Open the recorder")
            hear("two little men")
            words("Eleven miles apart")
            act("Take the tape")
            words("Homes visited 3 / 6")
            words("Tape found / Tide book found")
            visit("Ellis Ward", "Ellis Ward")
            words("Wind hers forward")
            act("Compare both receipts", "1")
            title("Compare receipts")
            offset(0)
            initial = heights()
            caption("Both channels")
            act("Left", "1")
            caption("Tide House solo")
            act("Right", "2")
            caption("West Pier solo")
            for i in (1, 2, 3):
                act("Advance", "ArrowRight")
                offset(i)
            wrong_way("The right latch is late")
            offset(3)
            partial = heights()
            assert initial[0] == partial[0] and initial[1][18:] == partial[1][:-18]
            shot("late")
            if os.getenv("RESUME48", "1") == "1":
                key("l")
                p.locator(".start28").filter(has_text="Resume").click(timeout=420_000)
                visible(".mix50 h2", "Compare receipts", 420_000)
                offset(3)
                caption("West Pier solo")
                assert partial == heights(), "Comparison changed on reload"
                log("Restored right solo at +0.75 s")
            act("Both", "3")
            caption("Both channels")
            for i in (4, 5, 6):
                act("Advance", "ArrowRight")
                offset(i)
            wrong_way("The right latch is early")
            offset(6)
            act("Back", "ArrowLeft")
            offset(5)
            words("One pair of knocks")
            left, right = heights()
            assert left == initial[0] and right == initial[1][30:] + initial[1][:30]
            assert max(abs(x-y) for x, y in zip(left, right)) < 3, "Waveforms fail to align"
            shot("scope")
            act("Keep this alignment")
            caption("Both doors close together")
            log("Manual comparison passed, both wrong offsets rejected")

            hear("Two knocks", "same stretch of tape", "practice boat", "a penny", "How good a winter",
                 "good roof", "office issues a receipt")
            words("my daughter on the set")
            act("Answer the call")
            hear("Iris Ward? I’m Eli", "kettle on", "hear that from out there", "spoon across it",
                 "I was eight", "Did I do it right", "I did say yes", "cut it off too soon",
                 "His has both our names", "my crew number", "Who gets the recording",
                 "Thanks for asking me yourself", "Harbour court", "sound library", "seven passengers")
            title("Tomas Vega")
            hear("back in their own beds", "bread recipe in Five", "west crossing without a boat",
                 "permission to play")
            words("both hands on the set")
            visible(".radio50 .legs48 button", "File the full tape")
            visible(".radio50 .legs48 button", "Withdraw the master")
            visible(".radio50 .legs48 button", "Call the engine room")
            shot("choice")
            act("Call the engine room", "3")
            hear("Ring the engine room")
            title("Iris Ward")
            caption("West Pier waiting")
            hear("Nine is under my hand")
            words("Leave the set open")
            act("Leave the line open")
            hear("You did it right", "I thought you were kissing it", "a wake under the bridge")
            words("seventh name")
            act("Keep the West Pier address")
            caption("West Pier · Address kept")
            words("West Pier service suspended")
            shot("after")
            log("Engine room alternative confirmed")

            key("Escape")
            visible(".district41 button", "Resume", 420_000)
            key("k")
            visible(".cases44 button", "Room Tone")
            assert p.locator(".cases44 button").filter(has_text="Room Tone").count() == 1
            key("Escape")
            visible(".district41 button", "Resume")
            key("8")
            visible(".radio50.quay48 footer > small", "West Pier · Address kept", 420_000)
            words("West Pier service suspended")
            visible(".radio50 .legs48 button", "01 · Tailor")
            assert not p.locator(".radio50 button").filter(has_text="Talk to Ellis").count()
            key("Escape")
            visible(".district41 button", "Resume", 420_000)
            assert not errors, errors[:3]
            log("Room Tone PASS · Tomas, flats 5/6/3, manual sync, engine room and Station Six reentry")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
