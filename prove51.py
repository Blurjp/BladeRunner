"""Keyboard test of the standalone Wren chapter, without injecting game state.

python prove51.py
GAME51 defaults to Wren51.html. Optional SCREENSHOT51=/tmp/{scene}.png.
DRAW_STRIDE51=1 CLOCK51=1 for full rendering at normal speed. RETURN51=1
to make a full round trip. SAVE51=/tmp/West.json preserves the actual export.
"""
import json
import os
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright


def smoke():
    game = Path(os.getenv("GAME51", "Wren51.html")).resolve(strict=True)
    stride = int(os.getenv("DRAW_STRIDE51", "180"))
    clock = float(os.getenv("CLOCK51", "12"))
    shots = os.getenv("SCREENSHOT51", "")
    if stride < 1 or not 1 <= clock <= 16:
        raise ValueError("Expected positive DRAW_STRIDE51, 1..16 CLOCK51")
    start = monotonic()
    errors = []

    def log(*args):
        print(f"[{monotonic()-start:6.1f}s]", *args, flush=True)

    def error(text):
        errors.append(text[:1200])
        log("Browser error", errors[-1])

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/tmp/chromium"), args=[
            "--mute-audio", "--disable-dev-shm-usage", "--in-process-gpu", "--no-sandbox",
            "--use-gl=angle", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        p = browser.new_page(device_scale_factor=float(os.getenv("DPR51", "1")),
                             viewport={"width": int(os.getenv("WIDTH51", "960")),
                                       "height": int(os.getenv("HEIGHT51", "540"))})
        p.on("pageerror", lambda e: error(e.stack or str(e)))
        p.on("console", lambda m: error(m.text) if m.type == "error" else None)
        p.set_default_timeout(60_000)
        # RAF timestamps are the standalone game's only source of frame time.
        # Share the same synthetic stamp across all callbacks for a frame.
        p.add_init_script("""{
            // Pass through to the native media element and observe the
            // chapter's detached voice player. No substitute audio or state.
            const play=HTMLMediaElement.prototype.play
            HTMLMediaElement.prototype.play=function(...args){
                if(this.src.startsWith('data:audio/mpeg'))window.proveSpeech51=this
                return play.apply(this,args)
            }
            const request = window.requestAnimationFrame.bind(window)
            let count=0, prior=null, frame=performance.now(), paint=true
            window.requestAnimationFrame = f => request(t => {
                if(t!==prior){
                    frame=prior===null?t:frame+Math.min(125,Math.max(0,t-prior)*SCALE)
                    prior=t
                    paint=!(count++%STRIDE)
                }
                f(frame)
            })
            if(STRIDE>1){
                const gl=WebGL2RenderingContext.prototype
                for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
                    const draw=gl[name]
                    gl[name]=function(...args){
                        if(paint||window.proveCapture51)return draw.apply(this,args)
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
                    window.proveCapture51=true
                    for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
                }""")
                p.screenshot(path=str(path))
                log("Captured", scene)
            finally:
                p.evaluate("window.proveCapture51=false")

        key = p.keyboard.press

        def state():
            return json.loads(p.evaluate("localStorage.getItem('ebb-west-51-e1')"))

        def visible(selector, text, timeout=14_000):
            assert not errors, errors[:3]
            p.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]

        def words(text):
            visible("footer p", text)

        def title(text):
            visible("header h2", text)

        def caption(text):
            visible("footer > small", text)

        def act(label, k="e"):
            visible(f'footer button[data-key="{k.lower()}"]', label)
            key(k)

        def hear(*lines):
            for line in lines:
                words(line)
                act("Listen")

        def walk(place, k="g", action=None):
            log("Walking to", place)
            act(place, k)
            visible('footer button[data-key="e"]', action or place, 90_000)
            caption("E · "+place)
            act(action or place)

        def speech():
            p.wait_for_function("""() => {
                const audio=window.proveSpeech51
                return audio && !audio.error && !audio.muted && audio.currentTime>.05
            }""", timeout=12_000)

        def card(minutes):
            visible("aside strong", f"{minutes} min")

        try:
            log("Opening", game.name, "draw stride", stride, "clock", clock)
            p.goto(game.as_uri(), timeout=90_000)
            visible("#ui.intro button", "The long way")
            key("3")
            visible("#ui.intro p", "Nine went to Tide House")
            visible("#ui.intro button", "Begin at Last Lock")
            shot("ticket")
            key("e")
            title("Last Lock")
            assert state()["prior"]["verdict"] == "boat"
            caption("Cross the gangway")
            shot("lock")
            key("v")
            visible("header button", "Third person")
            key("v")
            visible("header button", "First person")
            for sky in ("Mist", "Snow", "Squall", "Clear night", "Sea rain"):
                key("z")
                visible("header button", sky)
            assert state()["weather"] == 0 and state()["view"] == 0
            walk("Iris Ward", action="Talk to Iris")
            title("Iris Ward")
            words("I’d meet you on the west side")
            speech()
            key("y")
            visible("header button", "Voice off")
            assert p.evaluate("window.proveSpeech51.muted")
            key("y")
            visible("header button", "Voice on")
            key("r")
            speech()
            log("Voice playback, mute and replay passed")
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
            visible("#bearing", "Tied up")
            shot("wheel")
            act("Lights off", "n")
            assert not state()["b"]["lights"]
            act("Lights on", "n")
            assert state()["b"]["lights"]
            p.keyboard.down("w")
            try:
                p.wait_for_timeout(420)
                visible("footer > small", "Manual", 90_000)
            finally:
                p.keyboard.up("w")
            assert not p.locator("footer button").filter(has_text="Leave helm").count()
            act("Auto to West Pier", "g")
            visible("#bearing", "Auto")
            caption("Automatic crossing")
            log("Manual thrust handed over to autopilot")
            shot("helm")
            act("At the wheel", "c")
            assert state()["view"] == 2
            shot("chase")
            act("Chase", "c")
            act("Leave helm")
            title("On deck")
            walk("Iris Ward", "g", "Talk to Iris")
            hear("feel that through your feet", "Can you?")
            words("fork stuck in the port screw")
            act("Let the engine run")
            words("room at East Lodge")
            shot("underway")
            key("l")
            visible("#ui.intro button", "Resume Wren")
            saved = state()
            assert saved["talk"] and saved["a"]["at"] == "secret" and saved["b"]["auto"] == "west"
            p.reload()
            visible("#ui.intro button", "Resume Wren")
            key("e")
            words("room at East Lodge")
            title("Iris Ward")
            speech()
            log("Restored the underway conversation")
            hear("room at East Lodge", "know you’re coming")
            words("ladder backwards")
            act("Give her privacy to call", "1")
            hear("I can walk to the bow", "I’ll call when you go up front")
            visible("#bearing", "Auto")
            # Leave the span unanswered. Only the wall switch in Ward Seven
            # should unlock the late reply. The whole voyage is simulated.
            log("Crossing to West Pier on deck")
            visible("footer button", "Bed 7", 420_000)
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
            assert not p.locator("footer button").filter(has_text="Keep the cards").count()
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
            speech()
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
            visible("footer button", "Restore Ruth’s place")
            visible("footer button", "Leave Eddie on the card")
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
            visible("footer button", "Stern radio")
            shot("coda")
            key("k")
            visible(".notes article", "36 · 10 · 8")
            visible(".notes article", "Six nights for Iris")
            with p.expect_download() as pending:
                key("p")
            exported = pending.value
            result = json.loads(exported.path().read_text())["west51"]
            assert result["b"]["dock"] == "west" and result["p"]["area"] == "west"
            a = result["a"]
            assert a["done"] and a["outcome"] == "relief"
            assert a["light"] == 4 and a["shift"] == 12 and a["chair"]
            assert a["confide"] == "trust" and a["call"] == "send"
            if os.getenv("SAVE51"):
                exported.save_as(os.getenv("SAVE51"))
            key("l")
            visible("#ui.intro button", "Resume Wren")
            log("Export passed, opening the native file chooser")
            with p.expect_file_chooser(timeout=10_000) as pending:
                # Flush Playwright's asynchronous chooser interception before
                # delivering O to the chapter's window keydown listener.
                visible('#ui.intro button[data-key="o"]', "Import save")
                key("o")
            pending.value.set_files(exported.path())
            visible("#status", "Save loaded for preview")
            key("e")
            title("Ward Seven")
            assert state()["a"] == a
            log("Export and re-import passed")
            walk("Stern radio")
            hear("There you are again", "I’ll ask Kit")
            assert state()["a"]["echo"]
            if os.getenv("RETURN51") == "1":
                walk("Helm", action="Take the wheel")
                act("Auto to Last Lock", "g")
                act("Leave helm")
                log("Sailing home")
                visible("footer button", "Lock steps", 420_000)
                walk("Lock steps")
                hear("I got us some tea")
                assert state()["a"]["home"] and state()["b"]["dock"] == "home"
                log("Homeward journey passed")
            assert not errors, errors[:3]
            log("PASS · Wren crossing, ward, relief and return to the radio")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
