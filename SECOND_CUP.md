# The Second Cup | V86

A man is asleep outside a perfectly good bed. East Quay Hospital sends him a bill for the chair. By two in the morning, half the ward is waiting for him to start his rounds.

## Getting there

Download the raw file [The_Second_Cup.html](play/The_Second_Cup.html) and open the saved copy in a browser with WebGL 2. In Unreal use Gannet67/Gannet.uproject and click the Play In Editor viewport. To start beside the hospital, use B then S in the browser or X then S in Unreal. Press G to walk to the desk.

In the campaign, return to the city after The Roll Call and make the handoff. G leads to the next case. You can walk inside before the story reaches the hospital. Keep the boat on your left as you approach the entrance from the street. At the hospital, the bridge runs straight into Admissions. The service lift is at the back, beyond the desk. E calls it. Walk into the car when it arrives. Press 0 for Admissions, 1 for Ward Six or 2 for Night Service. You can look around and walk in the car during the ride.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the sample | B then S | X then S |
| Resume the sample | B then Z | X then E |
| Return to the main case | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Inspect, enter or call the lift | E | E |
| Select a floor inside the lift | 0, 1 or 2 | 0, 1 or 2 |
| Follow the lead or cancel the walk | G | G |
| Switch between two open leads | G | G |
| Preview a bedside channel | Left or Right | Left or Right |
| Keep the selected channel | E | E |
| Choose a reply | Number row | Number row |
| Close the inspection | Escape | Tab |
| Go back to the street from the hospital | R | T |
| Notes | N | N |
| Hide the interface | H | H |

Inspect the dispatch clock and the bedside set in either order. At the set, read the three transcripts. A preview is reversible. The line you choose will be the one the next person can hear. Follow the porter upstairs and check the lock on the side room. The previous case affects who meets you and whether you already have a staff key. Return to Admissions after the night shift. Retrace your steps to see what has changed.

### Saves

Back up the campaign and the separate sample. All sample starts share one slot. Browser keys are ebb.market.86 and ebb.market.86.sample. Export through N before moving a local HTML file or switching browsers. Import V85 JSON in case notes. Unreal uses Gannet67/Saved/Relief86.case and Relief86.sample. Earlier saves and their backups are checked in the corresponding slot. The native and browser formats are separate. F5 saves an active native case inside the service car. Older tower lifts still need to stop first. Resuming between floors keeps the moving car and clears the walking guide. Tap G to resume following a lead.

## Windows development

Start with [OpenCode_Second_Cup.txt](OpenCode_Second_Cup.txt) and the second-cup branch. Check local work first. Preserve newer source, edited Content, both save slots and any existing builds. The repository includes the new procedural scenes, code and portable preview. Recover missing earlier heavy exports from the local project or The_Ebb_Line_Source_V75.zip. See [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for asset preparation. New dialogue and bedside channels are in text. The 3D characters have animated poses. New recorded voices and performance capture are outside this build.

Use VS 2022 x64 Developer PowerShell at the repository root. Locate Unreal Engine 5.4, its Windows SDK, Node 24 and Python 3. Replace the example engine root with the installed location. Check exit codes and keep assertions enabled. The final batch file builds GannetEditor Win64 Development and launches the project.

```powershell
npm.cmd ci --include=optional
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Editing the case

- Edit relief86.mjs and run `node makeRelief86.mjs`. Commit the corresponding Gannet67/Source/Gannet/Relief86.inl. Preserve earlier reply indices and the offsets of simultaneous leads. Relief86.h and Towels74.h handle replay and the rehearsal. Wake74.h restores access from the previous choices.
- Ward86.h and ward86.mjs share metre units, a three-level service lift and a 24-character checkpoint. The return landing is (12835,1079) cm in Gannet and (205.7,23.36) m in the browser. The bridge begins 1.02 m further from the street. The hospital and Cab 119 cannot both own the same visitor.
- Infirmary86.h and infirmary86.mjs stage the building and character performances. Floor spacing is 4.4 m. The service grille follows the story key. Check the lift doors, cabin light, dispatch lamps, cups, notice and jacket on revisits. Harbour81.h and Sounding81.h move the listening box clear of the entrance. The browser rail split is in wharf86.mjs.
- GannetGame.cpp handles the native controller, notes and camera. Browser controls and framing are in market86.mjs and lens86.mjs. Use `node makeReliefPreview86.mjs` to rebuild the portable file from source and the archived Three.js runtime in play/Third_Weight.html. The standard npm build uses the installed dependencies and produces play/Second_Cup.html and The_Ebb_Line_Second_Cup_V86.html.
- The CPU scene suite uses actual Three.js geometry and ray intersections. It simulates the canvas, DOM, sound and GPU submissions. Check lighting and frame times in Unreal and a real browser.

### Acceptance on hardware

Load a copy of each older save column. Verify the listening post, both bridge entries, service lift doors and clearances at all three stops. Save during a ride, resume, leave the lift and walk back to the street. Test both clue orders, the three channels, four outcomes, two handoffs, key access on either side of a reload and all six revisits. Walk from the hospital back to the school, return by Cab 119, visit both flats, then cross the level 2 span and ride both tower lift banks. Test rain cover, bright signs, faces and text at night. Capture matched screenshots and CPU and GPU frame times on the RTX 4090 in PIE and packaged Win64 Development.
