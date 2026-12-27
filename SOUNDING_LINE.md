# The Sounding Line | V81

An arrival bell has been recorded on a day the launch never came alongside. A shoemaker wants Eli to try the treadle with one heel raised. Her daughter wants him to listen from the other side of the street.

## Play

Download [The_Sounding_Line.html](play/The_Sounding_Line.html) and open the saved page in a WebGL 2 browser. Use the raw file download on GitHub. The preview includes its runtime. Follow your own campaign from The First Fitting or use the sample.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the harbour sample | B then D | X then D |
| Resume the sample | B then Z | X then E |
| Return from sample to campaign | B then M | X then Tab |
| Follow an active lead | G | G |
| Inspect locally | E | E |
| Preview a pickup | Left or Right | Left or Right |
| Replay a pickup | R, enable sound with M | Space, with sounds imported |
| Take the highlighted pickup | E | E |
| Choose a specific pickup or reply | Number | Number |
| Leave a stop | Escape | Tab |
| Toggle clear view | H | H |

A preview leaves no mark. A choice is recorded. Try different orders. Captions and the moving lights work without sound. The browser draws the waveform from the signal. Visit both benches and the listening post after answering the last call. From a completed inspection press G to move to another trace.

Back up your campaign and sample before trying earlier chapter shortcuts. The new D and previous F samples share a rehearsal slot. Several older shortcuts replace the active browser campaign. Browser keys are ebb.market.81 and ebb.market.81.sample. Export a case from the journal with N before changing files or browsers. Keep the old page and original export. File-based storage can be isolated per URL. The Unreal slots are Gannet67/Saved/Sounding81.case and Sounding81.sample. Check each slot and its backups separately. Keep Fitting80 saves. The Unreal and browser formats are separate.

## Bring up the Unreal project on Windows

Use [the OpenCode handoff](OpenCode_Sounding_Line.txt) with a working copy on E:. Keep local changes, Content, exported assets, edited materials and previous builds. Use a separate checkout if necessary. Read [The First Fitting](FIRST_FITTING.md), [Salt Steps](SALT_STEPS.md), [The Fare in the Lid](FARE_IN_THE_LID.md) and [The Return Half](RETURN_HALF.md) for prior imports.

Git includes the native project, portable preview and story source. The heavy V75 export folders should come from an existing installation or The_Ebb_Line_Source_V75.zip. Restore only missing asset folders at their original relative locations under Gannet67 and DevArt71. Preserve current source. Stage V77 to V79 art following the linked instructions. The V81 native quay and launch use instanced engine shapes. The optional new sound bank can be generated locally.

Use Node 24, Python 3 and VS 2022 x64 Developer PowerShell with a Windows SDK. Run from the repository root. Check each exit status, fix any failed step and rerun it before relying on its output. Use the actual UE 5.4 installation path.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:sounding
npm.cmd run test:city
npm.cmd run check:native-story
npm.cmd run check:preview
npm.cmd run build
npm.cmd run check
npm.cmd test
py -3 -B prepare_salt79.py --sources
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Needle80_test.cpp /Fe:needle80.exe
.\needle80.exe
cl.exe /std:c++17 /EHsc /utf-8 Sounding81_test.cpp /Fe:sounding81.exe
.\sounding81.exe
cl.exe /std:c++17 /EHsc /utf-8 Quay81_test.cpp /Fe:quay81.exe
.\quay81.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Optional signals

The shore pickup has three synthesized mechanical cues, each 2.5 seconds at 48 kHz. Spoken lines appear as text. Generate the bank only when the destination does not exist. A mismatch needs investigation before replacing any local art.

```powershell
if (-not (Test-Path .\Gannet67\Sounding81Audio)) {
    node renderHarbour81.mjs Gannet67
}
node renderHarbour81.mjs Gannet67 --check
py -3 -B Gannet67/import_sounding81_test.py Gannet67
```

After staging and validating the previous art, open Gannet67/Gannet.uproject and run Gannet67/import_sounding81.py with the Unreal Editor Python plugin. This calls the Salt Steps importer and installs the SoundWaves in /Game/Ebb/Sounding81/Sound. For an existing imported world, use main(earlier=False) from that module in the editor for the three signals alone. The importer checks existing assets before writing. A missing bank leaves the visual controls available.

### Editing and acceptance

- Story source is sounding81.mjs. Keep prior answer IDs, ordering and saved paths stable. Run `node makeSounding81.mjs` to regenerate Gannet67/Source/Gannet/Sounding81.inl. Native logic lives in Sounding81.h, Wake74.h and GannetGame.cpp. Quay bounds and lift paths use Service67.h, Guide68.h and Lift72.h.
- Browser interaction and art use market81.mjs, lens81.mjs, sounding81.html, launch81.mjs and pickups81.mjs. Run `node makeSoundingPreview81.mjs` after edits. The standalone preview links archived V75 dependencies. Run the full esbuild build for changed dependencies and test both.
- The city smoke test uses real scene geometry with simulated DOM, storage, audio availability and renderer calls. It checks inherited cases, four harbour outcomes, camera rays, migration, save isolation and return visits. Run the C++ tests with assertions enabled. Test both real renderers separately.
- In Play In Editor, walk from a tower floor to the benches and the quay. Check rail boundaries, bollards, the lift, rain, camera clipping, readable text and input focus. Try each pickup, change your mind before recording, then leave and reload after one confirmed choice. Check F5 away from a moving lift. Verify old slots are recoverable and the sample stays separate. Test the four outcomes, revisit both benches and inspect the launch after reload. Check the sound bank in a packaged Development build.
- Launch Six responds to the chosen signal. It is a scripted harbour encounter. Free piloting remains a separate vehicle task. The Unreal scene uses its own geometry and materials. Verify the view on the RTX 4090 with real captures and frame times before reporting visual quality.
