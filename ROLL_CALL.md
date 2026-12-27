# The Roll Call | V85

One seat on the school boat is paid for twice. Take the last crossing with Irene. A teacher on the far side is still waiting to hear a name.

## Play

Download the raw file [The_Roll_Call.html](play/The_Roll_Call.html). Open it locally in a WebGL 2 browser. In Unreal open Gannet67/Gannet.uproject after building GannetEditor and click inside Play In Editor. Start beside East Quay using the sample shortcut or finish A Passenger in Winter and close the inspection. G follows the next lead. You can visit Cab 119 and East Tide before the case opens.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the sample | B then T | X then T |
| Resume the sample | B then Z | X then E |
| Return from sample to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Follow the next lead or cancel the walk | G | G |
| Board at East Quay or sail from inside | F | F |
| Exterior camera while aboard | C | C |
| Go back to the city while across the water | R | T |
| Inspect nearby evidence | E | E |
| Switch between the two open clues | G | G |
| Preview a transcript | Left or Right | Left or Right |
| Commit the highlighted line | E | E |
| Answer | Number row | Number row |
| Close an inspection | Escape | Tab |
| Case notes | N | N |
| Hide the interface | H | H |

Walk through the stern at the street end. Inspect the meter and the jump seat. Step away from the door and press F to sail. Irene pilots a fixed crossing. You can walk in the cabin while it moves and read notes without stopping the boat. Leave through the bow at the school. To return, walk through the bow again, press F and walk off at the stern when the doors open. Manual movement cancels the walking guide. Keep clear of the doors as they slide. G can handle travel between leads. At the recorder, read all three transcripts before choosing one. The cabin and school change after the register is signed. Come back to the landing for the final handoff.

### Saves

Back up the campaign and the shared sample slot before changing versions. Browser saves use ebb.market.85 and ebb.market.85.sample. Use N to export the active save before changing browsers or moving a local HTML file. Import V84 JSON through the case notes. The native saves are Manifest85.case and Manifest85.sample inside Gannet67/Saved. Each slot checks its own earlier files and backups. Browser and UE saves use separate formats. Native F5 saves an active case, including during the crossing. Wait for a moving lift to stop first. Test a copy when using a chapter shortcut. Starting another sample replaces the sample. Older starts may replace the main campaign.

## Develop on Windows

Use [OpenCode_Roll_Call.txt](OpenCode_Roll_Call.txt) and branch roll-call. Review local work before changing anything. Check the actual path to Unreal 5.4 and use VS 2022 x64 Developer PowerShell with Node 24 and Python 3 at the repository root. See [The Night Visitor](NIGHT_VISITOR.md) and [A Passenger in Winter](PASSENGER_IN_WINTER.md) for earlier assets. Restore only missing large exports from your installation or The_Ebb_Line_Source_V75.zip. Keep your local Content, saves and all newer source.

Run the commands below. Check every exit code. The editor build requires the local engine and project dependencies. Keep assertions enabled. The native tests run outside the editor.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:manifest
npm.cmd run test:passenger
npm.cmd run test:visitor
npm.cmd run check:native-story
npm.cmd run test:city
npm.cmd run check:preview
npm.cmd run build
npm.cmd run check
npm.cmd test
Push-Location .\Gannet67
try {
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Source map

- Edit manifest85.mjs for the case. Run `node makeManifest85.mjs` and commit the matching Manifest85.inl. Preserve existing reply indices, including both orders at the school. Manifest85.h, Towels74.h and Wake74.h connect the native case, sample and save history.
- Crossing85.h and crossing85.mjs implement the sliding doors, motion, passenger bounds, guide and checkpoint. The city end is at (12390,1079) cm in Gannet and (188,23.36) m in the browser. The route is 22 m with 11 seconds of travel and 2.2 seconds for the doors.
- GannetGame.cpp handles player input, inspection framing, case notes and transitions. Ferry85.h stages the vehicle, East Tide school, teacher and operator. Harbour81.h opens the quay. Check basic engine Cube, Cylinder and Sphere resources if the boat is missing. Check Widget3DPassThrough and WhiteSquareTexture when inspecting glass in a cooked build.
- In the browser use market85.mjs and lens85.mjs for input and staging, crossing85.mjs for passenger motion, wharf85.mjs for the approach, ferry85.mjs for the vessel and school, and crew85.mjs for Irene and Ruth. The characters are procedural. The new dialogue and recorder lines are written. No new voice takes are included.
- `node makeManifestPreview85.mjs` rebuilds the offline preview using the archived Three.js runtime in play/Third_Weight.html. `npm.cmd run build` uses the installed dependencies and produces play/Roll_Call.html and The_Ebb_Line_Roll_Call_V85.html. Build_Game.cmd opens the latter.

### Acceptance on the 4090

Verify the route on foot from No. 12 through No. 14 to the quay, especially entry without a guide. Board and depart manually. Walk against a bench and each closed door. Read N while underway, save on both legs, reload and finish in either clue order. Check the three recorder views, four possible register outcomes, both handoffs, the state of the gloves, return navigation, the tower shops, both lift banks on floors 0–3 and the level 2 span. Check a V84 campaign and confirm the sample does not overwrite it. Verify glass, rain cover, eye lines, the landing seam, text at narrow and wide resolutions and lighting with the HUD hidden. Capture screenshots and CPU and GPU frame times in PIE and a packaged Development build. The JavaScript controller suite uses real Three.js geometry with simulated canvas, audio, DOM, storage and GPU submissions. It measures logic and visibility. Native compilation, real rendering and performance require separate verification.
