"""Play The Standby Seat following the signed joint report and G30 callback.

Run python smoke47.py in the release directory. GAME47, DRAW_STRIDE47,
WIDTH47, HEIGHT47 and DPR47 override their V46 counterparts. ALARM47=55
checks the standing-room outcome instead of the default spare seat at 04:50.
All quest interactions and assertions use native keys, clicks and visible UI.
"""
import os
from time import monotonic
from playwright.sync_api import TimeoutError as PlaywrightTimeout


def continue47(p, key, visible, cockpit, log):
    minute = os.getenv("ALARM47", "50")
    if minute not in ("50", "55"):
        raise ValueError("Expected ALARM47=50 or ALARM47=55")

    def line(words, speaker="Lou Mercer"):
        visible(".seat47 footer p", words)
        visible(".seat47 h2", speaker)

    def note(words):
        visible(".seat47 footer small", words)

    def act(caption, hotkey="e"):
        visible(".seat47 footer button", caption)
        key(hotkey)

    def timed(caption):
        # A few gestures display a control before the animation releases
        # the key. Retry only while that same control remains visible.
        # Each of these gestures leads to a differently labelled control.
        control = p.locator(".seat47 footer button").filter(has_text=caption)
        control.wait_for(state="visible")
        limit = monotonic()+180
        while control.is_visible():
            key("e")
            try:
                control.wait_for(state="hidden", timeout=400)
            except PlaywrightTimeout:
                if monotonic() >= limit:
                    raise

    def resume():
        visible(".seat47 header button", "Save & exit")
        key("l")
        start = p.locator(".start28").filter(has_text="Resume")
        start.wait_for(state="visible", timeout=320_000)
        start.click()
        visible(".seat47 header label", "The Standby Seat", 320_000)

    def card():
        key("k")
        visible(".cases44 button", "The Standby Seat")
        key("7")
        visible(".invite45 h2", "The Standby Seat")
        visible(".invite45 .bill45", "North Apron")

    # Close file in the V46 runner acknowledges Lou's return call and leaves
    # us seated on G30. Use a numbered pad since the roof pin is now clear.
    log("Returning from G30 to Station Six")
    visible(".district41 h2", "Pilot seat")
    cockpit("Take off")
    key("e")
    visible(".district41 h2", "Free flight", 360_000)
    cockpit("Station Six")
    key("1")
    visible(".district41 h2", "Station Six")
    cockpit("Stand up")
    visible(".district41 h2", "Pilot seat", 1_200_000)
    visible(".district41 header label", "Station Six")
    key("f")
    cockpit("Walk out")
    key("r")
    cockpit("Walk aboard")
    card()
    visible(".invite45 .bill45 p", "Lou Mercer left a message")
    visible(".invite45 button", "Walk to Bay 2")
    key("g")
    cockpit("Sit with Lou", 1_200_000)
    visible(".district41 .task39", "Crew bay 2")
    key("e")

    # These lines depend on both the signed report and the earlier
    # conversation about Lou's foot. A generic, unacknowledged report fails.
    line("I tried them both")
    act("Sit beside Lou")
    line("Two clean approaches")
    act("Ask if she’s angry", "1")
    line("Are you angry with me?", "Eli")
    act("Listen")
    line("I got to fly him home")
    act("Listen")
    line("Put your heel down")
    act("Look at the clock")
    note("0 of 2 clicks")
    act("Turn the key")
    note("1 of 2 clicks")
    timed("Turn it one more click")
    note("Alarm 04:40")
    for value in ("45", "50", "55"):
        key("ArrowRight")
        note("Alarm 04:"+value)
    visible(".seat47 footer button", "Extra rest")
    resume()
    note("Alarm 04:55")
    line("Bus goes at five")
    key("ArrowLeft")
    note("Alarm 04:50")
    visible(".seat47 footer button", "Spare seat")
    if minute == "55":
        key("ArrowRight")
        note("Alarm 04:55")
    act("Set 04:"+minute)
    note("Bells on")
    act("Slide in the red felt")
    note("Felt in place")
    timed("Listen")
    line("I’m going to wake you")
    act("Look up at Lou")
    act("Keep that to yourself", "2")
    line("Can we leave that part alone?", "Eli")
    act("Listen")
    line("You can have the wall")
    act("Listen")
    act("Two taps. Keep it private", "2")
    line("Two taps on the wood", "Eli")
    act("Listen")
    note("Wake at 04:"+minute)
    act("Close your eyes until 04:"+minute)
    note("Two soft taps on the bench")
    timed("Sit up slowly")
    act("Check the queue")
    line("just behind the driver" if minute == "50" else "All the spares have gone")
    act("Wait with Lou")
    timed("Tap twice on the wood")
    line("all the way up your back")
    timed("Stand up")
    cockpit("Another morning")
    log("First morning complete, alarm restored and set for 04:"+minute)

    # The player is still by the bench. Opening the card again must start
    # the return encounter, not reset the first one or replay its departure.
    card()
    visible(".invite45 .bill45 p", "Next morning")
    visible(".invite45 button", "Meet Lou again")
    key("g")
    note("Another morning")
    outcome = "I sat up front" if minute == "50" else "I stood all the way"
    line(outcome)
    resume()
    note("Another morning")
    line(outcome)
    act("Sit down again")
    line("I tried your two taps on the rail")
    act("Ask for two more taps")
    line("Would you do it again?", "Eli")
    act("Listen")
    line("You can say no")
    act("Listen")
    line("I wonder if I could ring you")
    act("Meet here on the bench", "2")
    line("I can be here for the first bus", "Eli")
    act("Listen")
    line("which end’s wet")
    act("Stand up")
    cockpit("Remember")
    card()
    visible(".invite45 .bill45 p", "We agreed to leave it there")
    key("z")
    visible(".cases44 button", "Eleven Seconds")
    key("6")
    visible(".radio46 .foot46", "Joint check flight")
    key("Escape")
    cockpit("Remember")
    log("The Standby Seat PASS · both mornings, alarm, privacy, agreement and original report")


if __name__ == "__main__":
    import smoke46
    for key in ("GAME", "WIDTH", "HEIGHT", "DPR", "DRAW_STRIDE"):
        if key+"47" in os.environ:
            os.environ[key+"46"] = os.environ[key+"47"]
    os.environ["LEGS46"] = "5"
    os.environ["CONTINUE47"] = "1"
    smoke46.smoke()
