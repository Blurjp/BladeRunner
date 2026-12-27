# The Morning Answer | V96

Grace has taken off her shoes. From the sewing room upstairs, her sister can tell who is coming by the sound of a heel on the step. Ruth waits inside with a parcel and a pair of scissors.

## Enter Meridian Court

Extract the complete checkout. Double-click [Open_Meridian_Court.html](Open_Meridian_Court.html) on a machine with WebGL 2. Keep [play/The_Morning_Answer.html](play/The_Morning_Answer.html) next to the other files in play. The shortcut opens a separate save. Reopening it resumes the visit. For the campaign, launch the game in play without the shortcut, finish [A Place Laid Twice](FIRST_LIGHT.md) and walk east from the night gate.

The west door can be locked. Walk east to the lift lobby to get inside. Call the car with E at a landing. Wait for the doors, step into the cabin and use 0 for the parcel hall, 1 for alterations or 2 for Flat 2B. The west stair connects the lobby with floor 1. Use the lift for the top floor. Walk back outside to find the public horn.

## Controls

| Action | Browser | Unreal Play In Editor |
| --- | --- | --- |
| New shared sample, then follow the first lead | B then E then G | X then K then G |
| Resume shared sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk, look | WASD and drag | WASD and mouse |
| Guide or switch open leads | G | G |
| Examine or commit a physical action | E | E |
| Preview a ticket, stitch or thread | Left and Right | Left and Right |
| Reply | Number row | Number row |
| Close | Escape | Tab |
| Notes, weather, clean view | N, Z, H | N, Z, H |
| Return to quay | R | T |

The guide follows the walkable route. Move to take over. When two people are waiting you can switch before answering. Use the arrow keys and E at the carousel, sewing machine and cloth viewer. Look for a free end. Each successful lift of a strand is saved independently. A failed attempt leaves the thread alone. Revisit the diner and field office after the investigation.

## Save compatibility

The browser uses ebb.market.96, ebb.market.96.sample and ebb.market.96.meridian. Export the prior campaign through N before switching files or browsers. Local-file storage can differ between paths. Keep the old HTML and save exports. Previous browser slots can be read when available. The native files are Answer96.case and Answer96.sample under Saved. A fresh shared sample replaces its own progress. Keep a backup. The game accepts older checkpoints and writes an 88-character route record when the court requires the extra fields. Native and browser saves have separate formats.

## Windows and Unreal

Start from [meridian-court](https://github.com/Blurjp/BladeRunner/tree/meridian-court) or newer compatible work. Follow [OpenCode_Meridian_Court.txt](OpenCode_Meridian_Court.txt). See [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset imports. Recover missing heavy exports from existing local assets or The_Ebb_Line_Source_V75.zip and keep the newer source. Meridian Court uses procedural meshes and subtitled dialogue. No additional voice recording or stock character pack is required for the browser build.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
npm.cmd run test:answer96\nif ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:answer96" }\nnpm.cmd run test:place95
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92','Bed93','Reed94','Place95','Answer96') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Development

- Edit answer96.mjs and run node makeAnswer96.mjs. Keep action IDs, choice indices and older log sections stable. The standalone C++ test enumerates the reachable predecessor combinations. The JavaScript table test also covers synthetic predecessor combinations.
- The controller, camera and scene use court96.mjs, lens96.mjs, horizon96.mjs and stairs96.mjs. Native integration lives in GannetGame.cpp, Stairs96.h, Answer96.h, Towels74.h and Wake74.h. Route indices 68 through 75 are appended in route96.mjs and Route87.h.
- Rebuild the portable version with node makeAnswerPreview96.mjs. It uses dependencies from play/Third_Weight.html. The npm build creates play/Morning_Answer.html and The_Ebb_Line_Morning_Answer_V96.html using installed dependencies. Build_Game.cmd opens the latter. Keep the launcher pointed at the portable version.
- Test the two appointment orders and all three relief outcomes. Reopen the case on the stairs, in transit in the lift and partway through the viewer. Check the signed and unsigned plans, both doors, the original night gate, earlier bus and lift saves and the return visits in both weather states.
- Verify real editor and packaged rendering separately. The automated browser controller uses Three.js geometry and simulated draw submissions. The standalone native tests use the actual story and movement headers without the Unreal runtime. Neither measures frame time on a Windows GPU.
