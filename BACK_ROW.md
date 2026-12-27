# The Back Row | V90

Every seat on the first tram faces the place it just left. A conductor has a strip of film in her ticket punch. Halfway down the seawall there’s a row of tin birds, all looking the same way.

## From the baths

Continue from [The Last Towel](LAST_TOWEL.md). Walk east of the party line towards the clock. There are two ways to reach Farthing Market. Car 12 stops across from the Cameo. The pedestrians follow the weather vanes past the fish stalls. Both routes stay open for return visits.

To start a sample, first back up the shared sample slot. Download the raw [The_Back_Row.html](play/The_Back_Row.html), open the saved file in a WebGL 2 browser and press B, C, G in sequence. In Unreal open [Gannet.uproject](Gannet67/Gannet.uproject), start Play In Editor, focus the viewport and press X, W, G in sequence. Release each key before pressing the next one.

| Action | Browser | Unreal |
| --- | --- | --- |
| Replace the sample with The Back Row | B then C | X then W |
| Resume sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Inspect at arm’s length | E | E |
| Call tram or depart inside | F | F |
| Exterior or cabin view aboard | C | C |
| Start or stop guided travel | G | G |
| Reply | Number row | Number row |
| Preview film frames | Left or Right | Left or Right |
| Enlarge the selected frame | E | E |
| Leave inspection | Escape | Tab |
| Notes | N | N |
| Change weather | Z | Z |
| Hide interface | H | H |
| Return to quay | R | T |

Stand at the platform in line with the centre doors. Call the tram if necessary. Walk all the way inside before pressing F again. You can walk, talk and look at the mirror during the ride. The door stays closed between stations. Enter the cinema from the opposite side of the street. At the viewer you can examine three frames without using your enlargement. Revisit the clock, the tram and both floors of the baths after the show.

## Windows and Unreal

Start from [OpenCode_Back_Row.txt](OpenCode_Back_Row.txt) on back-row or compatible newer work. Preserve local Content. The archive The_Ebb_Line_Source_V75.zip and any existing asset exports can supply older heavy assets. Read [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for older import instructions. The new district, car and actors use procedural geometry. Dialogue, including signed conversation, is presented in English text. No new voices were recorded.

Keep backups of the campaign and shared sample. Browser keys are ebb.market.90 and ebb.market.90.sample. Export through N before moving the local file. Import earlier browser saves in the notes panel. Unreal uses Reel90.case and Reel90.sample in the editor project’s Saved folder, with fallback to older versions. F5 saves an active native case. Keep the two platforms’ save formats separate.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the root of a clean checkout run the commands below. Substitute your actual Unreal 5.4 root on the last line. That command builds GannetEditor Win64 Development and starts the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and checks

- Edit reel90.mjs and run `node makeReel90.mjs` to regenerate Reel90.inl. The order of replies is part of the native save format. Reel90.h replays recorded choices. Towels74.h builds the shared sample. Wake74.h manages both save slots. Keep the return conversations aligned across languages.
- market90.mjs handles input, sample migration and case progress. lens90.mjs runs the camera and scene. tram90.mjs includes the car, cinema, stalls, crew, lighting and frame art. promenade90.mjs opens the former end rail. horizon90.mjs clears the old skyline from the route. Native scene and controls are in Tram90.h, Baths89.h and GannetGame.cpp.
- route90.mjs and Route87.h extend the boardwalk to 357.78 m. Older targets 0 through 20 retain their IDs. The seven new stops are 21 through 27. Tram centres are at 264 and 344 m. Fully open doors, travel and braking take 15.8 seconds per run. The mirror and conductor move with the car. Keep prior 25- and 33-character records valid when handling extended 41-character checkpoints.
- `node makeReelPreview90.mjs` links the tracked preview to the archived Three.js runtime in play/Third_Weight.html. The regular npm build uses installed dependencies and produces play/Back_Row.html and The_Ebb_Line_Back_Row_V90.html. Build_Game.cmd runs that browser build.

## Acceptance on hardware

Run the earlier tower and hospital routes, both bathhouse floors and the post office during a weather change. Check each tram platform, the old end rail, both investigation paths, walking aboard and an inspection in motion. Verify a save midway through the trip and a save while a different vehicle is moving. Confirm the stalls dim with the projection lamp. Check each frame, all four screening decisions and conversations on the return journey. Verify that resuming a sample leaves the campaign intact.

The automated browser suite uses Three.js geometry, cameras and raycasts with simulated DOM, canvas, audio and draw calls. It cannot measure final lighting, frame times or image quality. Compile and run the standalone native tests, Play In Editor and a packaged Win64 Development build. Record the hardware, settings and resolution for all captures.
