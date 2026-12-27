# The First Bed | V93

A clock on Kiln Walk has paid Eli for four hours of sleep. He has been awake all night.

## Play

Continue [The Spare Key](SPARE_KEY.md) after making a promise at Anchor House. Head east on foot or press G. The two factories can be visited in either order. The west lift runs from the glassworks to accounts. The east lift connects the wash floor to the dormitory. A covered bridge links the upper landings.

For the offline edition download the raw [The_First_Bed.html](play/The_First_Bed.html) and open the file in a WebGL 2 browser. For Unreal open [Gannet.uproject](Gannet67/Gannet.uproject) after building the editor target. Start Play In Editor and focus the game viewport.

Back up the existing sample before choosing a new chapter. All chapters share one sample slot per platform. The campaign has a separate slot. Press keys in sequence.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start fresh sample and follow lead | B then G then G | X then G then G |
| Resume sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Follow lead or stop guiding | G | G |
| Inspect, call a lift or use the panel inside | E | E |
| Choose ground floor or upper floor inside a car | 0 or 1 | 0 or 1 |
| Preview glass, stop drum or rotate bridge viewer | Left or Right | Left or Right |
| Release drum brake | F | F |
| Commit the current reading | E | E |
| Reply | Number row | Number row |
| Close an inspection | Escape | Tab |
| Notes | N | N |
| Hide interface | H | H |
| Weather | Z | Z |

Drum six repeats Clear, Steam and Rinse every twelve seconds. Each mark lasts four seconds. Turn it by hand to hold the current mark. At the bridge, rotate the viewer until the marks meet, or take the second option to keep the image private. Only confirmed readings go in the case file. Revisit June and Milo on the pier after filing the ledger.

## Saves

Browser slots are ebb.market.93 and ebb.market.93.sample. Use N to export before moving the HTML file or changing browsers. Import older browser saves through notes. Unreal saves Bed93.case and Bed93.sample under the project Saved directory. F5 saves in the native game. Keep the two platforms' saves separate. Back up Saved and Content before testing. A restored 72-character route checkpoint includes both lifts. Old checkpoints with lengths 25, 33, 41, 49 and 57 remain supported.

## Windows and Unreal

Start from [first-bed](https://github.com/Blurjp/BladeRunner/tree/first-bed) or a compatible newer checkout. See [OpenCode_First_Bed.txt](OpenCode_First_Bed.txt) for the development brief. [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) describe earlier asset imports. Keep the newest available code when restoring missing heavy assets from local exports or The_Ebb_Line_Source_V75.zip. Kiln Walk and the two new characters use procedural geometry. New dialogue is written. No new voice track is included.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92','Bed93') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and tests

Edit bed93.mjs for dialogue and decisions. Run node makeBed93.mjs to regenerate Gannet67/Source/Gannet/Bed93.inl. Preserve existing reply ordering. Keep route93.mjs and Route87.h in step. The scene files are glassworks93.mjs and Glassworks93.h. kiln93.mjs and GannetGame.cpp connect player input and progression.

Run node makeBedPreview93.mjs to regenerate the portable preview after changing its inputs. The preview uses the library bundled in play/Third_Weight.html. The npm build uses the installed packages and outputs play/First_Bed.html and The_Ebb_Line_First_Bed_V93.html. Build_Game.cmd opens the latter.

The automated browser harness checks real geometry, camera rays, saves and controller state with simulated browser and drawing APIs. Verify native compilation, packaged assets, camera framing, lighting, sound and actual performance in Unreal on Windows. Walk between the lifts in both directions. Test restoring during travel with and without a passenger. Try each witness order and revisit the pier after all four possible decisions.
