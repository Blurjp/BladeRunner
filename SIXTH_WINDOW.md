# The Sixth Window | V87

The first passenger of the night hands Mara Finch a ticket with tomorrow’s date. By the time she looks up, the bus is empty. The fare box still says six.

## Playing

Download the raw [The_Sixth_Window.html](play/The_Sixth_Window.html) and open the saved copy in a WebGL 2 browser. Use B then L to start at East Quay. In Unreal, open Gannet67/Gannet.uproject, start Play In Editor, focus the viewport and press X then L. Press G to walk into the depot. In the campaign, finish the handoff in [The Second Cup](SECOND_CUP.md). Your promises at the hospital affect who is waiting at the stop. You can explore the street and ride before the case opens.

Follow the quay east. The depot faces the centre doors of the night bus. Walk into the aisle and look at the fare punch and three cords. Read the transcripts before pulling a cord. At Lantern Hill there are two doors to try. The order matters. Leave one scene untouched with G and you can still come back. Check the public telephone at the far end of the road. Visit the stops again after your decision.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the shared sample | B then L | X then L |
| Resume the sample | B then Z | X then E |
| Return to the campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Call the bus at either stop | F | F |
| Depart from inside the aisle | F | F |
| Change view while aboard | C | C |
| Inspect or confirm a cord | E | E |
| Follow, cancel or switch leads | G | G |
| Review a cord | Left or Right | Left or Right |
| Select a reply | Number row | Number row |
| Close an inspection | Escape | Tab |
| Return to the quay | R | T |
| Notes | N | N |
| Weather | Z | Z |
| Hide the interface | H | H |

The bus is a passenger service on a fixed route. You can walk inside during the trip. The doors stay shut until the vehicle has stopped. If you prefer walking, the sheltered half of the viaduct stays open when the low side floods. Walk all the way to the other stop and call the bus from there. The browser also provides a directory on L.

### Saves

Back up the campaign and sample before testing. Starting another sample replaces the existing sample. In the browser the keys are ebb.market.87 and ebb.market.87.sample. Export the case from N before changing browsers or moving the downloaded file. The browser can import V86 case JSON. The native slots are Gannet67/Saved/Window87.case and Window87.sample, with fallback to older slots and their backups. F5 saves an active native case while travelling. The moving vehicle and your position in it resume together. Press G to start following a lead again. Browser and native saves are separate formats.

## Windows development

Use the [OpenCode handoff](OpenCode_Sixth_Window.txt) with the sixth-window branch or a compatible newer checkout. Preserve edited Content and any local work. Use [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset preparation. Restore missing heavy exports from an existing project or The_Ebb_Line_Source_V75.zip if available. The new scene is procedural. Dialogue and cord transcripts are written in English. The two character performances use animated poses. The chapter does not include new voice recordings.

Run in VS 2022 x64 Developer PowerShell from the repository root with the Windows SDK, Node 24 and Python 3 available. Use an isolated checkout for npm ci. Replace the example UE 5.4 directory with the installed engine root. Check each exit code. The final command builds GannetEditor Win64 Development and launches the editor.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:window87
npm.cmd run test:relief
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Source and checks

- Edit window87.mjs and run `node makeWindow87.mjs`. Commit the generated Gannet67/Source/Gannet/Window87.inl. Keep numeric choices and simultaneous lead offsets stable. Window87.h, Towels74.h and Wake74.h handle replay, the independent sample and save migration.
- Route87.h and route87.mjs use local metres. The west and east platforms are 144 metres apart. Route checkpoints use 25 characters. Both rider and empty journeys can resume. The native anchor is (13758, -183) cm and the browser anchor is (231, 10.34) m. The bridge origins are (13860, -183) cm and (232, 10.34) m. A player can occupy only one of the hospital, the ferry and the bus route at a time.
- GannetGame.cpp and LastBus87.h stage the native experience. The browser uses market87.mjs, lens87.mjs, viaduct87.mjs and lastbus87.mjs. The skyline adjustment clears the bridge without moving the established streets.
- Rebuild the portable preview with `node makeWindowPreview87.mjs` using the archived runtime in play/Third_Weight.html. The npm build uses installed dependencies to produce play/Sixth_Window.html and The_Ebb_Line_Sixth_Window_V87.html.
- testWindowCity87.mjs uses Three.js geometry and ray intersections. It simulates the canvas, storage, sound, DOM and GPU submissions. Validate the visuals in a real browser and in Unreal.

## Hardware acceptance

Test both slots on copies. Walk east without guidance from the quay. Board manually and change views, move down the aisle, save in motion, restore, alight and walk into the flat. Stand in the doorway and check that departure is refused. Walk the bridge in both directions, change the weather mid-crossing, summon the empty bus and ride home. Test the three cords, both lead orders, four decisions, two handoffs and return visits. Check all six inspection cameras, both faces and the space around subtitles. Retest Ward Six and its service lift, the school ferry, the two flats, the high walkway and both older lift banks. Measure CPU and GPU frame times in PIE and a packaged Win64 Development build. Keep screenshots taken at the same positions, weather, resolution and quality settings.
