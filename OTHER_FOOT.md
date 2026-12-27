# The Other Foot | V91

Two collection tickets are stuck inside two left shoes. The shoes are three sizes apart. The signatures are identical. One person is waiting for you among the ice and herring. Another needs you to open a shop below the market.

## Getting there

Continue [The Back Row](BACK_ROW.md) in the campaign. Walk east past the Cameo’s street screen and inspect the brass rollers. The first entrance after the rollers is a ramp. It runs all the way down to the repair shops. Turn east at the bottom. The second entrance, past the ramp, leads into the fish hall. The freight lift at the back serves both floors.

To start a sample, back up the existing sample first. Download the raw [The_Other_Foot.html](play/The_Other_Foot.html), open the saved file in a WebGL 2 browser and press B, R, G in order. In Unreal open [Gannet.uproject](Gannet67/Gannet.uproject), start Play In Editor and focus the viewport. Press X, the letter O, then G. Release each key before pressing the next.

| Action | Browser | Unreal |
| --- | --- | --- |
| Replace the shared sample with this chapter | B then R | X then O |
| Resume the sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Inspect or call lift | E | E |
| Fish hall at street level | 0 inside lift | 0 inside lift |
| Repairs below | 1 inside lift | 1 inside lift |
| Follow a lead or stop guiding | G | G |
| Switch open leads at the scales or cabinet | G | G |
| Choose a reply | Number row | Number row |
| Change weather, including at the scale | Z | Z |
| Preview heel, arch or toe | Left or Right | Left or Right |
| Press the selected part into wax | E | E |
| Close inspection | Escape | Tab |
| Notes | N | N |
| Hide interface | H | H |
| Return to quay | R | T |
| Call tram or depart inside it | F | F |
| Exterior or cabin view aboard | C | C |

The time you spend at the drying cabinet matters. Watch what happens to the gutter over the scale as the weather changes. A wet reading stays in the saved case after the weather clears. You can finish the investigation in dry conditions. Moving the press lever is reversible until you make the impression. Visit Evelyn and Lionel again after the landing bell.

## Saves and Windows setup

The browser uses ebb.market.91 and ebb.market.91.sample. Use N to export before changing browsers or moving a local HTML file. Earlier browser saves can be imported from the notes panel. Unreal writes Sole91.case and Sole91.sample to the editor project’s Saved folder. The native loader searches older slots if the new ones are missing. Press F5 to save a running native case. Keep backups of both slots and use each save with its own platform.

Read [OpenCode_Other_Foot.txt](OpenCode_Other_Foot.txt) and start from other-foot or compatible newer work. Preserve local Content. [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) explain older imports. Existing exports or The_Ebb_Line_Source_V75.zip can supply missing heavy assets. The new market, props and characters use procedural geometry. Dialogue is written in English. There is no new voice recording.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and tests

- Edit sole91.mjs and run `node makeSole91.mjs` to regenerate Sole91.inl. The order of replies on each page is part of the save format. Store the resolved reply across both available sites. The live scale is weather dependent. Replaying a committed reading must work even if the weather changes later.
- market91.mjs handles the controller, sample and save migration. lens91.mjs handles the camera and scene. undercroft91.mjs builds the market. breakwater91.mjs opens the route after the cinema and horizon91.mjs shifts the old skyline. Native equivalents include Undercroft91.h, Tram90.h and GannetGame.cpp.
- route91.mjs and Route87.h extend the path to 421.78 m. Stops 0 through 27 retain their IDs. The eight new stops start at 28. The ramp begins at 366 m, the street entrance at 380 m and the lift at 394 m. The lower floor is 4.4 m below street level. Preserve the older 25-, 33- and 41-character saves alongside the new 49-character checkpoints.
- Run `node makeSolePreview91.mjs` to reproduce the tracked offline preview from source and the archived Three.js runtime in play/Third_Weight.html. The npm build uses installed dependencies and creates play/Other_Foot.html and The_Ebb_Line_Other_Foot_V91.html. Build_Game.cmd runs that browser build.

## Acceptance on the desktop

Play both openings. Walk down the slope, reload halfway and use the side passage to find repairs. Call the empty freight lift to the lower floor. Try to depart before clearing the threshold. Save halfway through a real trip, reopen, step out upstairs and leave through the fish hall. Traverse in reverse and test the original bath lift separately. Check all eight interactions, each outcome, the follow-up conversations, the tram and earlier districts. Inspect the hanging gloves, receipt drawer, scale movement, press positions, bell and both actors in wet and dry weather.

Browser automation uses real Three.js geometry and raycasts with simulated DOM, audio and draw calls. On the desktop run the C++ tests, Play In Editor and a packaged Win64 Development build. Verify the sightlines, lamp response and text at the intended resolution. Profile CPU and GPU costs on the street, on the ramp and in the service lift before making quality claims.
