# The Second Bell

Seven letters addressed to an empty flat. The same signature on every delivery and every return. Between the two towers, a radio operator is about to read the weather.

Download [Second_Bell.html](play/Second_Bell.html) and open it locally with WebGL 2. This is the self-contained street and Route Four edition. The combined build also contains the Wren crossing. Neither street edition requires a server.

## Start here

- Press **G** to follow the first address in *Waiting Time*. The investigation continues upstairs after your last conversation at Pearl Laundry. Your earlier choices carry forward.
- To start at the towers with a preset case history, select **Menu → Choose chapter → The Second Bell**. Export an existing case first if you want to keep it.
- To continue a previous game, press **N** and choose **Import case or completed Four ticket**. Select your Rain Market V64 or Second Bell V65 JSON backup. You can also bring in a completed Route Four ticket. Check the transfer preview before accepting. Opening an HTML file from a different path may use separate browser storage.
- Press **L** for the directory. Choose a destination for a guided walk, or take the two lifts at the back of North Post and Salt Market yourself. **L** at a landing or in a cabin opens the local controls. The two towers meet on level 2. Movement keys cancel the guide. If you reload during a ride, wait for the doors and select a destination again.
- Press **F** to exit or walk back to your vehicle. **WASD** drives and walks. Use **Space** to brake and **Shift** to run. **C** changes view. Drag to look. **V** changes vehicles while parked. **Z** changes weather. **M** toggles local sound. **U** toggles Ultra. **H** hides the display. **R** returns you and your vehicle to Pilot Marine.
- Read the physical exhibits on the window side of each room. Press **G** for the next lead and **E** to interact. Use numbers for dialogue choices. When the scale needs a vehicle, return to your car first. Start eastbound in the orange kerb lane and press **G** for an assisted approach.

## What is playable

The market and East Quay share one continuous, bounded road. Six vehicles can be driven. Three Vale variants have different rear assemblies, working cooling fans and speed or brake responses. The aero animation has no independent downforce model. Sixteen road vehicles make the return trip past the two port gates. Sea traffic, the overhead trains and the Petrel rescue flight are scenery in this chapter.

Two four-stop lifts, six upper interiors, the glass crossing, Tide Office and the Rescue 04 apron are walkable. The case uses distinct conversations and exhibit positions. Evidence, the order of interviews and whether you leave for the quay change the choices available later. Your save records decisions and the position and phase of both lifts.

The street uses original Three.js models, wet reflections, moving light, rain spray, procedural sound effects and six detailed character rigs for conversations. The street case uses written dialogue and procedural face movement. The city campaign and the street build have separate saves. Route Four and Wren are transfers between chapters.

## Rebuild

Use Node 24, the pinned npm dependencies and Python Playwright with a Chromium executable. Run in the repository root.

```sh
npm ci
node packSecond65.mjs
node packSecond65.mjs --wren
node packSecond65.mjs --check
node packSecond65.mjs --wren --check
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs
CHROME_BIN=/path/to/chromium python bell65_test.py --gpu
```

The fast browser replay drives real menus, dialogue, navigation and saves with the street drawing pass stubbed. The additional WebGL checks render selected frames from both packaged files. They do not measure hardware frame rate. Earlier published builds remain on their release branches.
