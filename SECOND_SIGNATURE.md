# The Second Signature | V88

A diver has brought up a dry sack of letters from a post office that went under sixteen years ago. One of the envelopes is still warm. There are two places to sign for it.

## Getting there

Download the raw [The_Second_Signature.html](play/The_Second_Signature.html) and open the saved file in a WebGL 2 browser. Press B then U to start at the far end of Lantern Hill. In Unreal open Gannet67/Gannet.uproject, start Play In Editor, focus the viewport and press X then M. In either version press G to walk to Nadine.

The campaign continues from [The Sixth Window](SIXTH_WINDOW.md). Go east from the old depot by bus or on foot. Walk past the public telephone on Lantern Hill and follow the boardwalk to Low Water Post. The tide clock marks the low crossing. The red telephone marks the covered crossing. Both lead into the same sorting hall. When the west gate floods, use the east bridge. If you are already on the low crossing when it floods, you can finish crossing.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the shared sample | B then U | X then M |
| Resume the sample | B then Z | X then E |
| Return to the campaign | B then M | X then Tab |
| Walk and look | WASD and drag | WASD and mouse |
| Inspect | E | E |
| Follow or cancel a guided walk | G | G |
| Switch between the two gates before answering | G | G |
| Review the marks on the slip | Left or Right | Left or Right |
| Keep the selected impression | E | E |
| Choose a reply | Number row | Number row |
| Close the inspection | Escape | Tab |
| Change weather | Z | Z |
| Hide the interface | H | H |
| Notes | N | N |
| Return to the quay | R | T |
| Call the bus or depart from inside | F | F |
| View from outside the bus | C | C |

You can follow the two leads in either order. After investigating one, decide how far to pursue the other. At the press you can review three marks and keep one. Backing away before choosing costs nothing. After filing the receipt, revisit the bakery, the driver’s flat, the depot and the public phone. The people on the old route have their own language for what just happened.

## Saves

Make a backup of the campaign and the separate sample before testing. Samples share one slot. The new browser keys are ebb.market.88 and ebb.market.88.sample. Use N to export before moving a local HTML file or changing browser. Earlier case JSON can be imported through the notes panel. Unreal uses Gannet67/Saved/Signature88.case and Signature88.sample with fallback to the corresponding earlier slot. Press F5 to save an active case in Unreal. Browser and Unreal saves have separate formats.

## Windows development

Start from [OpenCode_Second_Signature.txt](OpenCode_Second_Signature.txt) on second-signature or compatible newer code. Preserve local work and existing Content. Check [The Roll Call](ROLL_CALL.md) and [The Night Visitor](NIGHT_VISITOR.md) for earlier asset preparation. Use local assets or The_Ebb_Line_Source_V75.zip for missing heavy exports. The new exchange and actors are procedural. Dialogue and the telephone recording are presented in text. There is no new voice recording.

Use VS 2022 x64 Developer PowerShell in a clean checkout at the repository root with the Windows SDK, Node 24 and Python 3. Replace the example engine directory with your Unreal 5.4 installation. Check exit codes. The final command builds GannetEditor Win64 Development and launches Unreal Editor.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:signature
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
    foreach ($test in 'Quay81','Home83','Visitor83','Spool84','Passenger84','Crossing85','Manifest85','Ward86','Relief86','Route87','Window87','Signature88') {
        cl.exe /std:c++17 /EHsc /utf-8 "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE -ne 0) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Source

- The new story is in signature88.mjs. Run `node makeSignature88.mjs` to regenerate Gannet67/Source/Gannet/Signature88.inl. Signature88.h, Towels74.h and Wake74.h manage native replay and migration. Preserve the saved reply order across both rooms. If you change a return visit or dial transcript, update its matching text in Signature88.h. The browser parity tests check the 16 return visits.
- The V88 web controller and cameras live in market88.mjs and lens88.mjs. The Unreal controller is GannetGame.cpp. The web scene uses mailroom88.mjs and line88.mjs with walkway88.mjs moving an obstructing row of skyline instances. Native equivalents are Mailroom88.h and LastBus87.h. A single active shift determines Mara’s position across the hospital, depot and post office.
- Route87.h and route88.mjs use the original East Quay anchor. Local x runs from 0 to 212 m. The two new gates are at 178 and 201. The rear sorting tables are at 185 and 196. Original route stops use indices 0–5. The return and platforms use 6–8. Postal stops use 9–14. The new p checkpoint records a deeper room while retaining the 25-character layout. The older r record still restores the bus or walkway west of the extension.
- Run `node makeSignaturePreview88.mjs` to reproduce the offline preview from source and the archived Three.js runtime in play/Third_Weight.html. The npm build uses installed packages to produce play/Second_Signature.html and The_Ebb_Line_Second_Signature_V88.html.

### Acceptance on hardware

Use copies of both older saves. Test a handoff at the depot, a moving ride, manual entry past the phone, both gates, weather changes on the low crossing and a save inside the sorting room. Check the tide clock and phone in both orders. Check the optional missed lead, every press mark, all four decisions, both promises and return conversations. Confirm only one Mara is present. Look at both faces, all six devices and the lights above the chute at night. Repeat the hospital and tower lifts, school ferry, elevated walkway and earlier flats. The automated browser suite uses actual Three.js geometry and raycasting with simulated DOM, canvas, sound and GPU draws. Validate lighting, animation and performance in a real browser and on the RTX 4090 in PIE and packaged Win64 Development.
