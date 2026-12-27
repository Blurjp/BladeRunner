# The Spare Key | V92

June has been locked out of the radio booth. The list of vacant homes is still going out live. Across the pier a mechanic needs a hand. One of them has your word.

## Start on Mariner Pier

Continue [The Other Foot](OTHER_FOOT.md) after the shift bell. Walk east from the market or press G to follow the case. Stay on foot and cross aboard the Linnet. The west pier serves Mariner Radio. The east pier serves Anchor House.

Download the raw [The_Spare_Key.html](play/The_Spare_Key.html) and open it in a WebGL 2 browser. The engine project is [Gannet.uproject](Gannet67/Gannet.uproject). In Unreal start Play In Editor and click in the viewport. Back up any existing sample before using the shortcuts below. The sample is shared across chapters. The campaign uses a separate slot.

| Action | Browser | Unreal |
| --- | --- | --- |
| Replace the sample and follow the first lead | B then H then G | X then H then G |
| Resume sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Follow lead or stop guiding | G | G |
| Inspect | E | E |
| Reply | Number row | Number row |
| Call the launch at the pier or sail while aboard | F | F |
| Exterior or deck view | C | C |
| Tune the deck receiver | Left or Right | Left or Right |
| Listen, replay or mute at the receiver | M | M |
| Record the selected band | E | E |
| Close an inspection | Escape | Tab |
| Notes | N | N |
| Hide interface | H | H |
| Return to quay | R | T |
| Weather | Z | Z |

### The crossing

Wait for the centre gate to open, board and step clear of the doors. Press F. Walk along the deck during the crossing. You can sail while the receiver is open. The two orange buoys mark the stretch of water where the kitchen loop reaches the boat. The same signal is available on a return trip. Either of the other bands can be recorded while moored. Previewing a channel leaves the journal untouched.

Audio is optional. Press M at the receiver to hear the current band. The return visit plays the saved band even when the boat is out of range. The game uses generated effects for the engine, paper punches, kitchen, public relay and static. New dialogue is written, with no new voice recording. Revisit Ruth in the fish hall and Jonah in the repair shop after leaving the key board.

### Saves and development

Browser slots are ebb.market.92 and ebb.market.92.sample. Export with N before moving a local HTML file. Import prior browser saves from the notes panel. Unreal writes Key92.case and Key92.sample under the project Saved folder. F5 saves in the native game. Back up the entire Saved folder and local Content before building or changing versions. Test each platform with its own saves.

Start from [spare-key](https://github.com/Blurjp/BladeRunner/tree/spare-key) or compatible newer work. Read [OpenCode_Spare_Key.txt](OpenCode_Spare_Key.txt). [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) cover earlier asset imports. If needed recover missing heavy exports from existing local assets or The_Ebb_Line_Source_V75.zip. The new districts, characters and boat are procedural. The four audio clips are compiled into the native game.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and tests

- Edit key92.mjs and run `node makeKey92.mjs` to regenerate Key92.inl. The eight entry states inherit the previous decision and promise. Keep the reply numbers stable. Replaying a saved recording must never ask for a current signal.
- Edit carrier92.mjs and run `node makeCarrier92.mjs` to regenerate Carrier92.inl. Each clip contains 38,400 mono samples. DeckAudio92.h plays them in Unreal. The web companion synthesizes the same PCM.
- mariner92.mjs handles controls, migration and journal entries. lens92.mjs sets up cameras. airwaves92.mjs builds both piers and the boat. soundings92.mjs opens the market’s east rail. horizon92.mjs moves the skyline. Airwaves92.h and GannetGame.cpp handle the native scene.
- route92.mjs and Route87.h keep stop IDs 0 through 35 and add 36 through 43. The walk reaches 544.78 m. The boat runs from 449 to 513 m. The private relay is available from 462 to 500 m. Earlier 25, 33, 41 and 49 character checkpoints load alongside the 57 character boat record.
- `node makeKeyPreview92.mjs` rebuilds the offline file using the Three.js runtime in play/Third_Weight.html. The npm build uses installed dependencies and writes play/Spare_Key.html and The_Ebb_Line_Spare_Key_V92.html. Build_Game.cmd starts that browser build.

## Verification on the Windows desktop

Check the public phone, both interview orders, all three channels and four decisions. Take over the guide on the way to the launch. Save halfway across. Verify that the camera and both feet stay with the boat after reloading, walk to the radio, miss a recording and recover it on the next crossing. Verify sound changes once at each buoy and stops after closing the panel. Walk off at Anchor House, find Flat 6, return to the market and test both lifts, tram, hospital and older districts.

The controller tests use real geometry and raycasts with simulated browser APIs and draw calls. Run the native tests, editor play and a packaged Win64 Development build on the desktop. Check the framing, movement, actual sound, text and light response. Measure CPU and GPU times at a recorded resolution and settings.
