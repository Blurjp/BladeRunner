# A Place Laid Twice | V95

First Light opens at five. Grace has laid a second place at an empty chair. Leon is waiting at the piano shop, and the person who drew your coat is about to finish work.

## Start at the diner

Extract the checkout to a normal folder. Double-click [Open_First_Light.html](Open_First_Light.html). This follows a relative link to [the portable game](play/A_Place_Laid_Twice.html#first-light) and opens the first appointment. Keep the play folder next to the launcher. Future visits resume the same separate save. A WebGL 2 browser is required.

In the campaign, finish [A Rest Between Stops](REED_ISLAND.md). Leave the bus on the island side and walk east past the tidal exchange. The appointment you made determines where G leads you. Move freely to approach the other shop instead. Opening a conversation is reversible until you choose a reply.

The three shops share a second entrance. Walk in at the center of the shop and continue past the counter into the covered lane. Walk along it to the next door or go back to the street. The courier stand and night gate face the street. G walks the actual route. WASD takes over.

## Controls

| Action | Browser | Unreal Play In Editor |
| --- | --- | --- |
| New shared sample, then follow the first lead | B then N then G | X then J then G |
| Resume shared sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk, look | WASD and drag | WASD and mouse |
| Guide or switch open leads | G | G |
| Examine or commit a physical action | E | E |
| Select a drawer, key or position | Left and Right | Left and Right |
| Reply | Number row | Number row |
| Close | Escape | Tab |
| Notes, weather, clean view | N, Z, H | N, Z, H |
| Return to quay | R | T |

Move the tracing with the arrow keys. Compare the drawer with the hammer. The lower rail slides towards the hammer. Leave it centered when both marks share a column. The two ends have to meet before the rubbing can be taken. A failed alignment never consumes your evidence. Each choice at the shop changes which physical mark you carry.

## Progress

Browser saves use ebb.market.95, ebb.market.95.sample and ebb.market.95.firstlight. An existing V94 campaign or shared sample is read when a new save is absent and the browser exposes that storage. Local-file storage varies by browser. Use N to export your prior campaign before moving the HTML file or changing browsers. The previous launcher and portable release remain intact.

The native slots are Place95.case and Place95.sample in Saved. A new shared sample replaces the current shared sample. Back up Saved, Content and any earlier exports before testing. Never mix native and browser save files. Route checkpoints remain 80 characters and preserve the older lengths. A position at the tram threshold now classifies consistently before and after serialization.

## Windows and Unreal

Start from [first-light](https://github.com/Blurjp/BladeRunner/tree/first-light) or newer compatible work. Follow [OpenCode_First_Light.txt](OpenCode_First_Light.txt). See [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset imports. Recover missing heavy exports from existing local assets or The_Ebb_Line_Source_V75.zip and keep the newer source. First Light uses procedural meshes and subtitled dialogue. No additional voice recording or stock character pack is required for the browser build.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
npm.cmd run test:place95
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:place95" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92','Bed93','Reed94','Place95') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Development

Edit place95.mjs before running node makePlace95.mjs. Keep reply indices stable and keep all previous stops. The table in Place95.inl contains all reachable dialogue states. Wake74.h adds an optional chapter segment after the Route Four replies.

Movement lives in route95.mjs and Route87.h. The scene sources are lane95.mjs and Lane95.h. The open east connection uses causeway95.mjs and Causeway94.h. GannetGame.cpp, light95.mjs and lens95.mjs provide input, cameras, views, journals and callbacks.

Regenerate the portable preview with node makePlacePreview95.mjs. This uses the dependency block archived in play/Third_Weight.html. The regular npm build bundles the installed dependencies into play/Place_Laid_Twice.html and The_Ebb_Line_Place_Laid_Twice_V95.html. Build_Game.cmd opens the latter. Keep Open_First_Light.html pointed at the portable edition.

## Acceptance checks

- Start from a Route Four campaign and a separate sample. Run both invitation orders. Switch between the two people before committing, then check whose appointment counted.
- Approach all three businesses by the front and rear doors. Save in the covered walk and return to the same place. Try the walk in both weather states.
- Change the drawer and hammer in both directions. Close each selector without taking a reading. Try both wrong positions at the tracing glass. Confirm the case remains recoverable.
- Check a courier return, a warm tin left at the gate and a declined errand. Check both the unnamed route and the signed plan.
- Return to the exchange and the bus. Confirm the later dialogue matches the decision, then ride west and check both lifts at Kiln Walk.
- Verify the native build in the editor and a packaged Windows session. The browser controller suite uses Three.js scene geometry, ray tests and simulated draw calls. Run separate image and frame-time checks on the target GPU.
