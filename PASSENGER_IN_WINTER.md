# A Passenger in Winter | V84

Cab 119 keeps coming to collect a man who moved out last winter. Someone still mends the seat of his coat.

## Play

Download the raw [A_Passenger_in_Winter.html](play/A_Passenger_in_Winter.html) and open the saved file locally in a WebGL 2 browser. Use B then P to start a separate sample. In Unreal Editor use Play and press X then P. Campaign players can continue after The Night Visitor. Close the last inspection before following the new lead.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the sample | B then P | X then P |
| Resume a sample | B then Z | X then E |
| Return to the campaign | B then M | X then Tab |
| Walk, look and inspect | WASD, drag, E | WASD, mouse, E |
| Go to the next lead | G | G |
| Switch between the two untouched clues | G | G |
| Slide the cloth | Left and Right | Left and Right |
| Take the impression | E | E |
| Reply or select a specific impression | Number | Number |
| Close inspection | Escape | Tab |
| Hide the interface | H | H |
| Notes | N | N |

Follow the name on the door. The native quay has a new walkway east of the old rail. In the browser version the door sits beside the Tide Office. Both addresses are open to foot traffic without a level switch. The sample begins on the quay. No. 14 has its own letter slot, fitting glass, treadle and lightbox. At the lightbox the sheet of carbon records only one impression. After your choice at the door, return to the lamp on the left of Daniel's chair in No. 12. The chair and lamp have distinct inspection points. Revisit both flats after signing.

### Saves

Back up the campaign and sample before changing versions or browsers. Browser saves live under ebb.market.84 and ebb.market.84.sample. N exports the current record. Import V83 exports with N. Unreal keeps Passenger84.case and Passenger84.sample under Gannet67/Saved and reads earlier saves in the corresponding column. Do not interchange browser JSON and Unreal save files. F5 saves a native record outside a lift in motion. P, V, A, D and F samples share one slot. Older chapter starts may replace a campaign.

## Native checkout on Windows

Use [OpenCode_Passenger_in_Winter.txt](OpenCode_Passenger_in_Winter.txt) with the passenger-in-winter branch. Work on E: and inspect any local changes first. Keep edited Content and the old working project. Use the earlier [V83 preparation guide](NIGHT_VISITOR.md) to restore missing heavy V75 art exports and optional earlier sound banks. No new external artwork is required for the tailor's room. Its pieces are built from engine meshes. The new dialogue is written, with no new voice takes. Cab 119 is part of the story. Reserving a seat records a commitment for a subsequent encounter.

Use VS 2022 x64 Developer PowerShell at the repository root, Node 24, Python 3 and the installed UE 5.4 path. Keep assertions enabled. Check each exit code.

```powershell
npm.cmd ci --include=optional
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Files to edit

- passenger84.mjs contains the story and the two persistent decisions. Run `node makePassenger84.mjs` to regenerate the C++ table. Keep reply numbers stable. Watch is empty until the entry in Daniel's night book.
- Passenger84.h, Wake74.h and Towels74.h cover native replay and migration. GannetGame.cpp handles cameras, prompts and interaction. Keep the latest generated .inl in source control.
- Service67.h and Guide68.h cover movement and safe turns. Harbour81.h contains the extension. Spool84.h and Home83.h build the rooms and the state of their lights.
- The browser equivalents are market84.mjs, lens84.mjs, spool84.mjs, wharf84.mjs, home84.mjs and passage84.mjs. The portable `node makePassengerPreview84.mjs` path uses the archived V75 dependency block. npm run build makes the current full browser builds from source.

### Acceptance

Test an old campaign, both sample slots across V83 and V84, an uncommitted alignment, returning to the lamp after a reload and the three possible lighting states. Visit No. 14 on foot before its case starts, drive back to the street, take the lift and retrace the trip. Check the opening from the end rail, both side counters, rain under the awning, the lightbox lettering with and without the HUD and the lamp by the chair. Capture both native GPU timings and rendered frames on the RTX 4090. The CPU controller suite simulates the DOM, audio availability and GPU submission. The graph suite compares the browser story to the generated native data.
