# The Wake-Up Call | V97

June needs somebody to hold the end of a sail. Omar has bought two single tickets for a journey he expects to make alone. The launch is almost ready to leave.

## Enter Spindle Sound

Extract the full project and double-click [Open_Spindle_Sound.html](Open_Spindle_Sound.html). Keep the play folder in place. This opens a dedicated browser save. For the campaign, launch [The_Wake_Up_Call.html](play/The_Wake_Up_Call.html) in a WebGL 2 browser and finish [The Morning Answer](MERIDIAN_COURT.md). Head east from the harbour horn.

Walk along the waterfront to the landing. F calls the Kite. Wait for the gate, walk aboard through the center and press F to cross. Walk between the helm and the wax recorder during the trip. When the boat stops, the middle gate opens. The two doors on the east pontoon lead to the telephone exchange and sail loft. You can walk between them inside. On the way back, look in on the person you kept waiting.

## Controls

| Action | Browser | Unreal Play In Editor |
| --- | --- | --- |
| New shared sample, then follow the first lead | B then ] then G | X then Q then G |
| Resume shared sample | B then Z | X then E |
| Return to campaign | B then M | X then Tab |
| Walk, look | WASD and drag | WASD and mouse |
| Guide or switch open leads | G | G |
| Examine or commit a physical action | E | E |
| Preview a card, speed or socket | Left and Right | Left and Right |
| Call or sail the Kite | F | F |
| Exterior view while aboard | C | C |
| Listen or mute at the recorder | M | M |
| Reply | Number row | Number row |
| Close | Escape | Tab |
| Notes, weather, clean view | N, Z, H | N, Z, H |
| Return to quay | R | T |

The browser sample shortcut uses the right square bracket key. Starting a new shared sample replaces only that sample. G follows the current lead and lets you switch between two open appointments. WASD takes control.

## Use the recorder

Press F at the recorder to sail. Use M to listen. The receiver changes from static to six bell strokes inside the white buoys. Rain narrows the recording window to 1039–1063 m. In clear weather the range is 1027–1075 m. The matching visual prompt works with sound off. Press 1 in range, or 2 for the anonymous quay copy. Crossing back gives you another chance. Use the arrows to preview the groove speed and E to play it. The sounds are mechanical effects. Spoken lines appear in subtitles.

## Saves and compatibility

The new browser slots are ebb.market.97, ebb.market.97.sample and ebb.market.97.spindle. Use N to export the old campaign before moving local HTML files. Browser storage for local files can vary by path. Keep earlier exports. The native saves are Call97.case and Call97.sample in Saved. Back up Saved and edited Content before starting. The native and browser formats are separate. Older route records remain readable. An extended record stores launch motion, direction and a passenger position relative to the deck in 96 characters.

## Windows and Unreal

Start from [spindle-sound](https://github.com/Blurjp/BladeRunner/tree/spindle-sound) or newer compatible work. Follow [OpenCode_Spindle_Sound.txt](OpenCode_Spindle_Sound.txt). See [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset imports. Recover missing heavy exports from existing local assets or The_Ebb_Line_Source_V75.zip and keep the newer source. Spindle Sound uses procedural meshes and subtitled dialogue. No additional voice recording or stock character pack is required for the browser build.

Use Visual Studio 2022 x64 Developer PowerShell, the Windows SDK, Python 3 and Node 24. From the repository root in a clean checkout run the commands below. Substitute the installed Unreal 5.4 directory on the final line. It builds GannetEditor Win64 Development and opens the editor.

```powershell
npm.cmd ci --include=optional
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd ci --include=optional" }
npm.cmd run test:call97
if ($LASTEXITCODE -ne 0) { throw "Failed to run npm.cmd run test:call97" }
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88','Towel89','Reel90','Sole91','Key92','Bed93','Reed94','Place95','Answer96','Call97') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Development

- Edit call97.mjs and regenerate Call97.inl with node makeCall97.mjs. Use node makeWax97.mjs to regenerate the mechanical signals from wax97.mjs. Keep all response keys and prior indices stable. The standalone native test reaches 20 starting states. The JS audit also tests four synthetic combinations.
- The browser uses pier97.mjs, lens97.mjs, route97.mjs, horizon97.mjs, stairs97.mjs and waterline97.mjs. Native code lives in GannetGame.cpp, Waterline97.h, Route87.h, Call97.h, WaxAudio97.h, Towels74.h and Wake74.h. New stops are appended at indices 76 through 83.
- Regenerate the offline game with node makeCallPreview97.mjs. The dependency block comes from play/Third_Weight.html. The npm build uses installed dependencies to produce play/Wake_Up_Call.html and The_Ebb_Line_Wake_Up_Call_V97.html. Build_Game.cmd opens the latter.
- Check both lead orders, the key errand, the return trip, steering clear of closed gates and the two entrances. Resume while walking aboard, while sailing, during a conversation and after the signal. Try both weather states and confirm a failed patch preserves the prior evidence. Return to the court to check changed replies and the old elevators.
- The automated controller uses Three.js geometry with simulated draw submissions. The standalone native tests exercise actual story, motion and save code without the editor. Verify Unreal compilation, rendered images, sound output and Win64 frame times on the target machine separately.
