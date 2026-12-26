"""Play Change of Watch from Station Six through the Ward Seven coda.

Run from V29 with python /tmp/v51/smoke51.py. GAME48 defaults to D09.html.
Set RESUME48=1 for a save and reload at sea. SAVE51=/tmp/wren51.json
copies the completed local save for testing a later chapter. SCREENSHOT48
can contain {scene}. CHROME_BIN, WIDTH48, HEIGHT48, DPR48, DRAW_STRIDE48,
and CLOCK48 work as in smoke50.py. Use DRAW_STRIDE48=1 CLOCK48=1 for full
real-time rendering. No game state is injected.
"""
import json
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
            if not shots or ("{scene}" not in shots and scene != "helm"):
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

        def visible(selector, text, timeout=24_000):
            p.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]

        def words(text):
            visible(".reach51 footer p", text)

        def title(text):
            visible(".reach51 h2", text)

        def caption(text):
            visible(".reach51 footer > small", text)

        def act(label, k="e"):
            visible(".reach51 .legs48 button:enabled", label)
            key(k)

        def hear(*lines):
            for line in lines:
                words(line)
                act("Listen")

        def walk(place, k="g", action=None):
            log("Walking to", place)
            act(place, k)
            # An approach and the E prompt can share a name. Wait until
            # guidance has released the walker and the actual action is up.
            visible(".reach51.quay48 .legs48 button:enabled", action or place, 480_000)
            visible(".reach51.quay48 footer > small", "E · "+place, 480_000)
            act(action or place)

        def card(minutes):
            visible(".reach51 .card51 strong", f"{minutes} min")

        def capture():
            dest = os.getenv("SAVE51")
            if not dest:
                return
            # Read only after Hang up has saved. The browser remains in the
            # playable scene and the copy is the game's original JSON.
            raw = p.evaluate("key => localStorage.getItem(key)", "ebb09en51")
            assert raw, "Missing V51 save"
            saved = json.loads(raw)["sky28"]["cross41"]["fare48"]["wren51"]
            assert saved["active"] and not saved["talk"] and saved["b"]["dock"] == "west"
            assert saved["a"]["done"] and saved["a"]["outcome"] == "relief"
            assert saved["a"]["light"] == 4 and saved["a"]["shift"] == 12
            path = Path(dest)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(raw, encoding="utf-8")
            log("Saved post-coda fixture", path)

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
            visible(".cases44 button", "Wren")
            key("9")
            visible(".jump50 h2", "Chapter start")
            visible(".jump50 button", "Wren · The long way")
            key("5")
            visible(".jump50 button.active44", "Wren · The long way")
            visible(".jump50 button", "Walk to Bay 2")
            key("g")
            log("Walking to Bay 2")
            visible(".jump50 button", "Start Change of Watch", 480_000)
            visible(".jump50 main", "west crossing is suspended")
            shot("ticket")
            key("8")
            visible(".reach51.quay48 h2", "Last Lock", 480_000)
            if "unmute" not in p.locator(".reach51 header").inner_text().lower():
                key("m")
            visible(".reach51 header button", "Unmute")
            caption("Cross the gangway")
            shot("lock")
            walk("Iris Ward", action="Talk to Iris")
            title("Iris Ward")
            words("I’d meet you on the west side")
            shot("iris")
            hear("I’d meet you on the west side", "eyebrows", "paints them", "I tied up Nine",
                 "seventh passenger")
            words("Ruth Bell")
            act("Take the card")
            words("That receipt says I took her")
            act("Ask what she signed", "2")
            hear("what you put down", "I put down that I’d seen her go")
            act("Remember the signal")
            words("engine going")
            act("Find the helm")

            walk("Helm", action="Take the wheel")
            title("Wren")
            caption("Moored")
            visible(".log51 strong", "Tied up")
            shot("wheel")
            p.keyboard.down("w")
            try:
                p.wait_for_timeout(420)
                visible(".reach51 footer > small", "Manual", 90_000)
            finally:
                p.keyboard.up("w")
            assert not p.locator(".reach51 .legs48 button").filter(has_text="Leave helm").count()
            act("Auto to West Pier", "g")
            visible(".log51 strong", "Auto")
            caption("Automatic crossing")
            log("Manual thrust handed over to autopilot")
            shot("helm")
            act("Leave helm")
            title("On deck")
            walk("Iris Ward", "i", "Talk to Iris")
            hear("feel that through your feet", "Can you?")
            words("fork stuck in the port screw")
            act("Let the engine run")
            words("room at East Lodge")
            shot("underway")
            if os.getenv("RESUME48") == "1":
                key("l")
                p.locator(".start28").filter(has_text="Resume").click(timeout=480_000)
                visible(".reach51.spoken49 footer p", "room at East Lodge", 480_000)
                title("Iris Ward")
                log("Restored the underway conversation")
            hear("room at East Lodge", "know you’re coming")
            words("ladder backwards")
            act("Give her privacy to call", "1")
            hear("I can walk to the bow", "I’ll call when you go up front")
            visible(".log51 strong", "Auto")
            # Leave the span unanswered. Only the wall switch in Ward Seven
            # should unlock the late reply. The whole voyage is simulated.
            log("Crossing to West Pier on deck")
            visible(".reach51.quay48 .legs48 button", "Bed 7", 1_800_000)
            caption("Check the bed and the clock")
            shot("west")
            walk("Bed 7")
            words("old maternity wing")
            shot("bed")
            hear("old maternity wing")
            words("under the foot end")
            act("Look underneath")
            hear("second set of dents", "cot here", "got a brass button", "That’s for Kit")

            walk("Time clock")
            words("Two time cards")
            act("Read the punches")
            hear("pay for the divorce")
            words("Who’s got the kid")
            card(0)
            for step in (3, 6):
                act("+3 min", "ArrowRight")
                card(step)
            key("e")
            card(6)
            caption("Set the gap between shifts")
            assert not p.locator(".reach51 .legs48 button").filter(has_text="Keep the cards").count()
            act("−3 min", "ArrowLeft")
            card(3)
            for step in (6, 9, 12):
                act("+3 min", "ArrowRight")
                card(step)
            caption("Punches matched")
            shot("punches")
            act("Keep the cards")

            walk("Crew locker", "3")
            hear("Two jackets", "came with the knife")
            words("strip of green cloth")
            act("Try the inner pocket")
            words("spare watch ticket")
            act("Unfold the ticket")
            hear("A relief ticket")
            words("Relief ticket")

            walk("Lamp window", "4")
            words("One yellow chair")
            caption("Two lights on the span")
            act("First flash", "j")
            act("Second flash", "j")
            shot("lamp")
            act("Listen")
            title("Eddie Bell")
            hear("A pair from the window", "Eddie Bell? It’s Eli", "Teeth done")
            words("a third one")
            act("Pull up a second chair", "2")
            hear("put a third one up", "bit of toast")
            words("Relief ticket / Signal")
            log("Both forms of relief evidence found")

            walk("Ward phone")
            title("Ruth Bell")
            hear("about the blankets", "Ruth? I’m in Seven", "Iris just rang me", "one grown-up",
                 "office to put Eddie", "both sleeping here", "works the span", "between the shifts",
                 "She deals the cards", "Took her six months")
            words("hiding the aces")
            act("Wait for Iris")
            title("Iris Ward")
            hear("I told them I saw you get aboard", "You can ask me", "come home with me")
            words("half a table")
            act("Ask about the book")
            hear("Nine’s still out of service", "Put me back", "keep the card as it stands",
                 "cover my watch", "lamp line", "six nights on the boats", "I’ll turn the table")
            caption("night crew has offered a relief watch")
            words("ward book on my knee")
            visible(".reach51 .legs48 button", "Restore Ruth’s place")
            visible(".reach51 .legs48 button", "Leave Eddie on the card")
            shot("choice")
            act("Sign the relief ticket", "3")
            hear("Put my name on the relief ticket", "We put the cot down", "Iris left her key",
                 "find a playing card", "What colour?")
            words("look up your sleeve")
            act("Check your cuff")
            hear("number on the back")
            words("Don’t ring that from the ward")
            act("Keep the number")
            words("switching the lights off")
            act("Hang up")
            caption("Relief signed · Six nights on the boats")
            visible(".reach51 .legs48 button", "Stern radio")
            capture()
            shot("coda")

            key("Escape")
            visible(".radio50:not(.reach51) .legs48 button", "Resume Wren", 480_000)
            key("f")
            visible(".reach51.quay48 footer > small", "Relief signed · Six nights on the boats", 480_000)
            title("Ward Seven")
            visible(".reach51 .legs48 button", "Stern radio")
            assert not errors, errors[:3]
            log("Change of Watch PASS · Wren crossing, ward, relief, North Apron and reentry")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
