# The Last Towel | V89

When Eli reaches Argent Baths the queue is already around the corner. Dora Webb recognises something he’s been carrying for years. Upstairs, Tomas Reed is trying to get one more shift out of the boiler.

## How to play

Continue [The Second Signature](SECOND_SIGNATURE.md) from the existing campaign. Ride the night bus from East Quay to Lantern Hill or walk the viaduct. Follow the boardwalk past Low Water Post and pick up the street phone on the seawall. The front door is just beyond it. Follow the corridor past the counter to the changing rooms. The lift is against the back wall. Call it with E, wait for the doors to open and step all the way inside.

To go straight to the new chapter, save a copy of your current sample first. For the browser download the raw [The_Last_Towel.html](play/The_Last_Towel.html), open it locally in a WebGL 2 browser and press B then the letter O then G. For Unreal use [Gannet.uproject](Gannet67/Gannet.uproject), start Play In Editor, focus the viewport and press X then U then G. Press each key separately.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the shared sample | B then O | X then U |
| Resume a sample | B then Z | X then E |
| Return to the campaign | B then M | X then Tab |
| Move and look | WASD and drag | WASD and mouse |
| Inspect or call the lift | E | E |
| Ground floor or service floor inside the cabin | 0 or 1 | 0 or 1 |
| Follow or cancel guidance, switch open leads | G | G |
| Choose a reply | Number row | Number row |
| Preview one of three temperatures | Left or Right | Left or Right |
| Use the selected temperature | E | E |
| Close inspection | Escape | Tab |
| Notes | N | N |
| Change weather | Z | Z |
| Hide the interface | H | H |
| Return to the quay | R | T |
| Call the night bus or depart aboard it | F | F |
| Exterior bus view | C | C |

You can go upstairs before searching the locker. Previewing the dial uses no steam. Before committing, check what the next person in the queue will have left. Walk back to the post office after finishing the case. Try both the diver’s bench and the red telephone. The tram is the lead for the next chapter.

## Preserving progress

Campaign and sample stay separate. The browser uses ebb.market.89 and ebb.market.89.sample. Export via N before moving a local HTML file or changing browsers. Import earlier browser saves through the notes panel. Unreal writes Towel89.case and Towel89.sample under Gannet67/Saved in the editor and can fall back to older saves. Back up Saved before trying this. F5 saves an active case in Unreal. Keep browser and native files in their respective versions.

## Windows and Unreal

The [OpenCode handoff](OpenCode_Last_Towel.txt) starts from last-towel or a compatible newer checkout. Read [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for older asset imports. Existing local Content and the older The_Ebb_Line_Source_V75.zip can supply missing heavy exports. The bathhouse, equipment and new characters use procedural geometry. Dialogue is written in English. There is no new recorded performance.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Node 24 and Python 3. Run these commands at the repository root in a clean working copy. The final line uses an example engine directory. Substitute the installed Unreal 5.4 root. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Project map

- Edit towel89.mjs and regenerate Gannet67/Source/Gannet/Towel89.inl with `node makeTowel89.mjs`. The order of replies on each page is part of the save format. Towel89.h replays both inquiry orders. Keep the return conversations in afterWash89 and AfterWash together. Towels74.h builds the separate sample. Wake74.h handles native slot migration.
- market89.mjs and lens89.mjs run the browser controller and cameras. baths89.mjs, postwalk89.mjs, seawall89.mjs and line88.mjs build this part of the promenade. GannetGame.cpp, Baths89.h, Mailroom88.h and LastBus87.h cover the corresponding Unreal scene and input.
- route89.mjs and Route87.h extend East Quay to 257.78 m. Preserve station indices 0 through 14. The new six stops start at 15. The bath entrance is at 225 m. The lift is at 236 m with 4.4 m between floors. Both landings, the moving cabin, rider position and door state must agree after loading. Read earlier 25-character checkpoints alongside extended 33-character ones.
- `node makeTowelPreview89.mjs` builds the tracked offline preview using the archived Three.js runtime in play/Third_Weight.html. The normal npm build uses installed dependencies to create play/Last_Towel.html and The_Ebb_Line_Last_Towel_V89.html. Build_Game.cmd runs that browser build.

## Acceptance

Test the restored post office with both prior promises and both ways of opening the locker. Follow either lead first, leave the press before committing, try all temperatures and verify four outcomes and two new promises. Check the hanging coat, second boiler, hatch, old phone and desk after reloading. Walk manually to both lift landings. Try to depart with one foot outside, save midway, reload and step off after the doors open. Return on foot and by bus. Recheck the flooded crossing, hospital and tower lifts, older shops and the campaign after visiting the sample.

The browser controller tests use actual Three.js geometry and raycasts, with simulated DOM, canvas, sound and render calls. They cannot verify the final lighting, performance or the native build. Run the standalone C++ tests, Play In Editor and a packaged Win64 Development build on the intended PC. Record settings, resolution, CPU and GPU timings and matching frames from street level and the lift. Keep a copy of the last working build.
