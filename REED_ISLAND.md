# A Rest Between Stops | V94

Route Four went out of service the year the road went under. At the far end of Kiln Walk there is a bus with its doors open. Someone has left a ticket for you.

## Play

Finish [The First Bed](FIRST_BED.md) at the dormitory. Take the lift back down and walk east to the transfer punch. After the punch, inspect the turning shed or board the bus. The first appointment you accept determines who waits. You can visit both. G offers the appointment you promised first. When both are available, press G again in the conversation to walk to the other one without committing a reply.

For a direct start from an extracted checkout, open [Open_Route_Four.html](Open_Route_Four.html) at the repository root. Keep the play folder beside it. This opens the same game at the transfer punch. The direct link uses its own slot, ebb.market.94.route4, and draws just the two nearby districts when you are east of the washhouse. It restores the full view on the way back. The first visit starts at the ticket. Later visits resume your last direct checkpoint. Opening the main file without the #route-four fragment uses the regular campaign and shared sample.

For local play download [A_Rest_Between_Stops.html](play/A_Rest_Between_Stops.html) as a raw file and open in a WebGL 2 browser. For Unreal build [Gannet.uproject](Gannet67/Gannet.uproject), start Play In Editor and focus the game viewport. Press keys in sequence. Starting a new sample replaces the shared sample. Export or back it up first. Campaign progress has a separate slot.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start a fresh sample and guide to the punch | B then B then G | X then B then G |
| Resume sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Follow lead or take over | G or WASD | G or WASD |
| Inspect, take a reading or send a signal | E | E |
| Call bus or depart from inside | F | F |
| Exterior or cabin view | C | C |
| Turn selector | Left or Right | Left or Right |
| Listen, replay or mute at the pipe | M | M |
| Reply | Number row | Number row |
| Close an inspection | Escape | Tab |
| Notes | N | N |
| Hide interface | H | H |
| Weather | Z | Z |
| Return to quay | R | T |

Step clear of the centre doors before departure. Walk to either end of the bus while crossing. Listen through the pipe with M. Select Bell and press F to run the bus. The two strikes carry between 681 and 729 metres in clear weather and between 696 and 714 in rain. Confirm the count with E while in range. Wait for the next stop and press F again if you miss it. The other two sources are available at a stop. All clues have visual equivalents. M also replays a confirmed count on a later visit.

At the signal box add the two counts, continuing from one after three. The second choice leaves the school circuit open. Return to the bird hide to set service and see Leon aboard Route Four. The timetable and the conversations back at the glassworks and washhouse remember your decision. A maintenance crossing stays available for travel.

## Saves

Browser slots are ebb.market.94 and ebb.market.94.sample. Use N to export before changing browsers or moving your HTML file. Unreal uses Reed94.case and Reed94.sample under Saved. F5 saves during the ride. Keep the two platforms' saves separate. Back up Saved and Content before testing. The 80-character route checkpoint adds the bus to older 25, 33, 41, 49, 57 and 72 character records. A longer native campaign can exceed the old 650-byte limit. The new upper bound is 1,024 bytes. Structural and checksum validation still apply.

## Windows and Unreal

Start from [reed-island](https://github.com/Blurjp/BladeRunner/tree/reed-island) or newer compatible work. Follow [OpenCode_Reed_Island.txt](OpenCode_Reed_Island.txt). See [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset imports. Recover missing heavy exports from existing local assets or The_Ebb_Line_Source_V75.zip and keep the newer source. The amphibious bus, buildings, props and actors in this chapter use procedural geometry. The four listening pipe effects are synthetic and any spoken lines are conveyed through text.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
npm.cmd run test:reed94
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:reed94" }
npm.cmd run test:bed93
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:bed93" }
npm.cmd run test:key92
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:key92" }
npm.cmd run test:sole91
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:sole91" }
npm.cmd run test:reel90
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:reel90" }
npm.cmd run test:towel89
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:towel89" }
npm.cmd run test:signature
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:signature" }
npm.cmd run test:window87
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:window87" }
npm.cmd run test:relief
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:relief" }
npm.cmd run test:manifest
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:manifest" }
npm.cmd run test:passenger
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:passenger" }
npm.cmd run test:visitor
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:visitor" }
npm.cmd run check:native-story
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run check:native-story" }
npm.cmd run test:city
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:city" }
npm.cmd run check:preview
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run check:preview" }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run build" }
npm.cmd run check
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run check" }
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd test" }
Push-Location .\Gannet67
try {
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92','Bed93','Reed94') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and tests

Edit reed94.mjs for dialogue and decisions and hydro94.mjs for effects. Preserve reply order. Regenerate the native tables with node makeReed94.mjs and node makeHydro94.mjs. The route files are route94.mjs and Route87.h. Scene construction lives in causeway94.mjs and Causeway94.h. island94.mjs and GannetGame.cpp integrate movement, controls and progression.

Regenerate the portable page with node makeReedPreview94.mjs when its source changes. It uses the archived dependency block in play/Third_Weight.html. The standard npm build uses installed packages and writes play/Rest_Between_Stops.html and The_Ebb_Line_Rest_Between_Stops_V94.html. Build_Game.cmd opens the latter.

The controller harness tests real scene geometry with simulated browser input and draw calls. The C++ standalone executables exercise the shared logic outside the Unreal runtime. Check UE5 rendering and audio in Play In Editor and a packaged Windows build. Verify both appointment orders, service changes, return visits, bad checkpoints and loading during the crossing.
