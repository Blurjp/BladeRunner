# The Home Line

A call comes through to Rescue 04. Windward has booked a seat for a woman called Ruth Gray. Ivan wants you to leave it empty.

[Home_Line.html](play/Home_Line.html) is the self-contained Rain Market and Route Four release. Download the raw HTML and open it locally with WebGL 2. The combined build also includes the Wren crossing.

## Follow the case

Begin at the kerb with *Waiting Time* and *The Second Bell*. Both cases carry your decisions into the new investigation. Press **N** to export before starting another chapter. You can import a completed Route Four ticket or a market JSON save from V64, V65 or V66. A new file path may have separate browser storage.

**B → 5** starts *The Home Line* on the East Quay with an example case history. This replaces the active local case. Press **G** at the flight desk, read Ivan's request, and use the numbers or click to reply. **G** follows your next lead, including the walk to the Petrel and the flight. When the docking light comes on, press **G** again to walk to the interview or object. During assisted flight **G** hands you control. Radio calls pause the flight until you close the message or finish the exchange.

Take time with the carrier, the key board and the two channels at Lantern. The order in which you visit the buildings matters.

## Leave the route

| Key | Action |
| --- | --- |
| P | Walk to the Petrel and board. When aboard, open the flight plan. |
| W / S | Thrust forward or reverse. Use W or Up to launch. |
| A / D | Turn left or right. |
| Q / E | Slide sideways in flight. |
| Up / Down | Climb or descend. I and K also work. |
| Space | Brake. Any flight input takes over from assisted flight. |
| L | Select a landing site. On the street, open the directory or lift. |
| C | Cycle chase, cockpit and starboard views. Drag to look around. |
| F | Step out after docking. On a remote roof walk back to the aircraft. On the street, leave or return to the car. |
| M / Z | Toggle local sound or cycle rain, fog and daybreak. |
| U / H | Toggle Ultra shadows and supersampling or hide the display. |
| R | Recover at Pilot Marine with the case intact. |

For a manual landing, slow below 7 km/h, centre the aircraft within 2.5 m of the pad and descend from under 10 m above it with only Down held. The last metres engage landing assistance. Use **L** if the approach is blocked.

## Scope

The Petrel flies inside a bounded district with four usable pads. Three rooftop interiors have walkable floor plans and physical clues. Foot exploration is first person. Boarding uses a continuous camera move between the stairs and flight view. The player cannot walk around a moving cabin. Swept collision volumes protect the hull and allow a rebound. There is no deformable body simulation. The outer skyline, trams and harbour traffic are scenery. The older city campaign remains a separate build.

English dialogue drives brief gestures, head turns and facial poses. The new lines have no recorded voices. **M** enables local turbine, footstep, traffic and weather effects. Use the corresponding release branch to reproduce an older bundle.

The [Vale kit](VALE_STUDIO.md) exports three road cars to Blender, GLB and static FBX. The Unreal importer and [frame-time playtest](4090_PLAYTEST.md) are separate from the browser chapter. They still need an editor run and GPU measurements.

## Rebuild and check

Use Node 24 with the locked dependencies, Python Playwright and Chromium.

```sh
npm ci
node packHome66.mjs
node packHome66.mjs --wren
node packHome66.mjs --check
node packHome66.mjs --wren --check
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs *66_test.mjs
CHROME_BIN=/path/to/chromium python home66_test.py
CHROME_BIN=/path/to/chromium python render66_test.py
python frametime66_test.py
```

The controller test replaces only the drawing pass. It uses the geometry for walking and docking, navigates menus, restores old cases, tries invalid imports and reloads two histories in flight. The rendering test uses both packed HTML files with WebGL 2 and samples a flight, a rooftop conversation and an exhibit. Neither measures performance on a physical GPU.
