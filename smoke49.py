"""Play Salt Bend and The Clean Plate on a clean D09.html via visible controls and native keys.

Run python smoke49.py. Optional GAME48, CHROME_BIN, WIDTH48, HEIGHT48,
DPR48, DRAW_STRIDE48 (default 180), CLOCK48 (default 4), RESUME48=1,
RESCUE48=ramp, and SCREENSHOT48=/tmp/route-{scene}.png. For real-time
full rendering set DRAW_STRIDE48=1 CLOCK48=1. No game state is injected.
"""
import os
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright


def smoke():
    game = Path(os.getenv("GAME48", "D09.html")).resolve(strict=True)
    stride = int(os.getenv("DRAW_STRIDE48", "180"))
    clock = float(os.getenv("CLOCK48", "4"))
    rescue = os.getenv("RESCUE48", "axle")
    shots = os.getenv("SCREENSHOT48", "")
    if stride < 1 or not 1 <= clock <= 16 or rescue not in ("axle", "ramp"):
        raise ValueError("Expected positive DRAW_STRIDE48, 1..16 CLOCK48 and axle or ramp RESCUE48")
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
            if not shots or ("{scene}" not in shots and scene != "rescue"):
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

        def visible(selector, text, timeout=240_000):
            p.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout)
            assert not errors, errors[:3]

        def words(text):
            visible(".salt48 footer p", text, 640_000)

        def act(caption, k="e"):
            # The rescue action is rendered disabled during the impact.
            visible(".salt48 .legs48 button:enabled", caption, 480_000)
            key(k)

        def hear(*lines):
            for line in lines:
                words(line)
                act("Listen")

        def inspect(n, name, title):
            # At a previous location, Examine may still be present for a
            # frame. Wait for the NEW marker to reach zero metres first.
            visible(".quay48 .legs48 button", name)
            key(str(n))
            visible(".quay48 .legs48 button", name+" 0 m", 640_000)
            visible(".quay48 footer small", "Something here belongs")
            act("Examine")
            visible(".quay48 h2", title)
            visible(".quay48 footer small", name)
            log("Inspecting", name)

        try:
            log("Opening", game.name, "draw stride", stride, "clock", clock, "rescue", rescue)
            p.goto(game.as_uri(), timeout=300_000)
            p.locator(".start28").click()
            p.wait_for_selector(".data28")
            key("o")
            p.wait_for_selector(".docket33")
            key("0")
            p.wait_for_selector(".walk39")
            key("k")
            visible(".cases44 button", "Salt Bend")
            key("8")
            visible(".invite45 h2", "Salt Bend")
            visible(".invite45 button", "Walk to Bay 2")
            key("g")
            log("Walking to Bay 2")
            visible(".district41 button", "Board 07", 1_200_000)
            key("8")
            visible(".salt48 .legs48 button", "Board 07")
            if "unmute" not in p.locator(".salt48 header").inner_text().lower():
                key("m")
            visible(".salt48 header button", "Unmute")
            shot("curb")
            act("Board 07")
            act("Take the seat")
            words("First coach to North Apron")
            visible(".salt48 h2", "Eli")
            visible(".salt48 .legs48 button", "Stand")
            log("Riding 07")
            act("Take the first coach")
            words("Mika, from the Last Cup")
            visible(".salt48 h2", "Mika Frost")
            shot("tray")
            act("Steady it beside the lift", "2")
            hear("scratched all these names", "Five regulars", "One at a time")
            act("Pass her the salt")
            hear("draw the way home")
            act("Compare the bend")
            hear("little brass studs", "pulling them up")
            words("holes in the dark")
            act("Tell Mika what you did", "1")
            hear("those two out myself")
            act("Call the clinic van")
            hear("Tomas. Eli on the seven", "The gate’s coming up", "caught my back step",
                 "anybody in the back")
            words("right up against the rail")
            visible(".salt48 h2", "Tomas Vega")
            act("Keep Tomas talking", "2")
            hear("stay with me", "boat under my feet")
            act("Clip into the safety strap")
            act("Step outside")
            visible(".salt48 footer small", "Outside the moving coach")
            hear("Keep the door clear")
            act("Reach beneath the step")
            hear("hook under the coach", "Or drop our lift", "only van", "Five people in chairs")
            words("only reach one")
            visible(".salt48 footer small", "Both save Tomas")
            visible(".salt48 .legs48 button", "Drop the lift")
            visible(".salt48 .legs48 button", "Hook the axle")
            shot("rescue")
            if os.getenv("RESUME48") == "1":
                key("l")
                p.locator(".start28").filter(has_text="Resume").click(timeout=420_000)
                words("only reach one")
                visible(".salt48 footer small", "Both save Tomas")
                log("Rescue checkpoint restored")
            axle = rescue == "axle"
            act("Hook the axle" if axle else "Drop the lift", "1" if axle else "2")
            words("back wheel" if axle else "There goes the platform")
            act("Reach back for Mika")
            act("Climb back inside")
            log("Cleared Salt Bend")
            hear("my collar", "say something", "pick up my fork" if axle else "in the mirror",
                 "asking me what I could see", "Axle’s folded" if axle else "first bus")
            act("Stay on the line")
            words("good shoes" if axle else "names on that rail")
            act("Stay with them")
            hear("rest of that sentence", "studs for the city", "survey van", "Tide House",
                 "miss the turn", "nine nights", "Bare feet", "liked your eggs",
                 "blue on the city map", "three minutes to get clear", "keep the clinic dry")
            act("Pick up the breakfast tray")
            act("Trace the missing turn")
            act("Ask Tomas for his route")
            hear("loading bay", "bend you drew", "Runs right under", "iron door",
                 "street under the quay", "Eight months", "kept it on the till")
            act("Look up at North Apron")
            visible(".salt48 footer small", "North Apron · The lower street", 640_000)
            act("Ask Mika to bring her key", "1")
            act("Hear their answer")
            visible(".salt48 footer small", "Van 31 out of service" if axle else "Lift out of service")
            words("inside my coat" if axle else "work for all five")
            act("Step off 07")
            visible(".quay48 h2", "North Apron")
            log("On foot at North Apron")
            shot("quay")
            dispatch, lookout, hangar = "Dispatch · Radio desk", "Lookout · Binoculars", "Hangar · Parts rack"
            inspect(1, dispatch, "The spare ear")
            words("Mercy 31" if axle else "Five lights")
            act("Turn the earpiece")
            act("Plug it in")
            words("HANGAR WEST")
            act("Put it down")
            inspect(2, lookout, "Under the waterline")
            act("Wipe the glass")
            words("cord drops beneath")
            act("Follow the reflection")
            words("Six plates")
            act("Put it down")
            inspect(3, hangar, "The west rack")
            act("Slide the parts tray")
            words("top of the line")
            act("Sign Eli", "1")
            words("receiver at Dispatch")
            act("Put it down")
            inspect(1, dispatch, "A place left over")
            act("Knock against the wood", "1")
            words("my little stumble")
            act("Put it down")
            inspect(3, hangar, "The warm end")
            words("I save a little for Mika")
            shot("parcel")
            act("Put it down")

            def walk49(dest, button, k="g"):
                # The remote route label and the arrival prompt can be the
                # same. Only the remote button has a distance marker.
                route = f'.plate49.quay48 .legs48 button:has(.track49[data-dest="{dest}"])'
                p.wait_for_selector(route, timeout=640_000)
                key(k)
                visible(".plate49.quay48 .legs48 button:not(:has(.track49))", button, 640_000)
                key("e")
                p.wait_for_selector(".plate49.spoken49")
                log("Investigating", dest)

            def checkpoint49(text):
                key("l")
                p.locator(".start28").filter(has_text="Resume").click(timeout=420_000)
                words(text)
                p.wait_for_selector(".plate49.spoken49")

            def adjust49(label, count, check=None):
                knob = ".plate49.spoken49 .knob49 small"
                visible(knob, f"0 / {count}")
                if label == "Turn the key":
                    key("ArrowRight")
                    visible(knob, "1 / 3")
                    key("ArrowLeft")
                    visible(knob, "0 / 3")
                for pos in range(1, count+1):
                    act(label)
                    visible(knob, f"{pos} / {count}")
                    if pos == 1 and check and os.getenv("RESUME48") == "1":
                        checkpoint49(check)
                        visible(knob, f"{pos} / {count}")
                        log("Restored partial plate position")

            walk49("bay", "Meet Mika")
            visible(".plate49 h2", "Mika Frost")
            hear("first round on foot" if axle else "All five got in to work")
            words("Mercy packed" if axle else "folding bridge")
            act("Brace the trolley wheel")
            act("Lift the clinic bag" if axle else "Lift the folded bridge")
            act("Share the crust")
            hear("I saved you a bit", "heel for me", "clean plate in the breakfast tin")
            act("Set the saucer under the pipe")
            hear("Leave the saucer under it")
            act("Carry the plate to the stairs")

            walk49("door", "Iron door")
            words("Feel the notch")
            adjust49("Turn the key", 3)
            act("Let the key turn")
            hear("It goes round")
            act("Lift the ring together")
            hear("wet line on the back")
            act("Look for the source")
            words("Which first?")
            visible(".plate49.quay48 .legs48 button", "Laundry")
            walk49("pump", "Pump room", "5")
            words("clean plate under that little spout")
            adjust49("Slide the plate", 3, check="clean plate under that little spout")
            act("Hold the plate steady")
            act("Pull the spring lever")
            words("Blue as a bruise")
            shot("sample")
            act("Tip off the water")
            act("Follow the pipe to the laundry")
            walk49("laundry", "Laundry")
            adjust49("Lower the hem", 2)
            act("Watch the loose threads")
            act("Lift the hem out")
            words("Same blue as the plate")
            act("Feel the cloth")
            words("Blue starch")
            act("Gather both samples")

            walk49("kitchen", "Tide kitchen")
            act("Knock on the kitchen door")
            visible(".plate49 h2", "June Bell")
            words("Wipe your shoes")
            shot("june")
            act("Set the plate down")
            hear("I do the cooking", "traced your name", "knocking back", "I made your eggs", "gave me one")
            act("Turn over the first plate")
            adjust49("Align the rings", 2)
            act("Show June the rings")
            hear("One plate over each floor drain")
            act("Let Mika ask first", "2")
            hear("who told them this was all water", "He came back on foot", "You knew what was in it",
                 "Four men", "three minutes sooner", "promised a new drain", "their three minutes were worth",
                 "library book", "somebody had finished", "as far as the wedding", "another load coming",
                 "red cord stops the pump", "kitchen shuts", "open the café", "six ask you", "Three wanted me")
            words("pull that cord now")
            visible(".spoken49 .legs48 button", "Seal six rooms")
            shot("choice")
            act("Stand back · Lose the kitchen", "2")
            words("Get your feet up")
            visible(".plate49.spoken49 footer > small", "June opens the floor")
            if os.getenv("RESUME48") == "1":
                checkpoint49("Get your feet up")
                visible(".plate49.spoken49 footer > small", "June opens the floor")
                log("Restored second kitchen decision")
            shot("drain")
            hear("Get your feet up", "jars going over", "under them", "pot and a burner", "here in the mornings")
            act("Take the plate back upstairs")

            walk49("return", "Check in")
            words("sent the trolley back")
            act("Look under the handle")
            hear("Six empty medicine pouches" if axle else "A picture from the relief bus", "The saucer’s full")
            words("The rinse finished")
            act("Empty the saucer")
            act("Slide the clean plate")
            hear("It’s running again")
            words("Mercy rinses cold")
            act("Keep the second sample")
            words("Six plates at one end")
            visible(".spoken49 footer > small", "Six rooms open · Kitchen closed")
            shot("return")
            act("Step away")
            visible(".plate49.quay48 footer > small", "The lower street stays open")
            key("Escape")
            visible(".district41 button", "Resume Salt Bend", 480_000)
            key("8")
            visible(".plate49.quay48 h2", "North Apron", 640_000)
            visible(".plate49.quay48 footer > small", "The lower street stays open")
            assert p.locator(".plate49 .track49").count() == 0, "Completed leads reappeared"
            key("Escape")
            visible(".district41 button", "Resume Salt Bend", 480_000)
            assert not errors, errors[:3]
            log("The Clean Plate PASS · pump first, second kitchen decision, Station Six and reentry")
        except Exception:
            if not p.is_closed():
                log("Last visible UI", p.locator("body").inner_text(timeout=5000)[-1200:])
            raise
        finally:
            browser.close()


if __name__ == "__main__":
    smoke()
