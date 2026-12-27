# The First Fitting | V80

A call for Eli comes through on a private line. A woman has kept a pattern in a phone book for years. Across the bridge, her daughter has been adding up the same six Sundays. There is one sheet of usable carbon between them.

## Try it

Download [The_First_Fitting.html](play/The_First_Fitting.html) from GitHub. Open the local file in a WebGL 2 browser. It includes the city and works offline. Continue after Salt Steps for your own history.

| Action | Browser | Unreal Editor |
| --- | --- | --- |
| Start or replace the sample | B then F | X then F |
| Resume the sample | B then Z | X then E |
| Return to the campaign from the sample | B then M | X then Tab |
| Follow a lead | G | G |
| Inspect at the current stop | E | E |
| Read the earlier record during inspection | N | N |
| Leave inspection | Escape | Tab |
| Toggle a clear view | H | H |

The browser opens the campaign at launch. Only the Fitting shortcut uses the separate browser sample. Older chapter shortcuts still replace the active campaign. Use N to export a copy before transferring to a different page or browser. Storage may be scoped to a single local file. Keep exported cases and original saves. Browser keys are ebb.market.80 and ebb.market.80.sample. Unreal uses Saved/Fitting80.case and Saved/Fitting80.sample and checks each slot's own backups and predecessors. Browser JSON and Unreal records have different formats.

Walk from Salt Steps into the south tower. Take the lift to Flat 09 on S1. Follow the case across the bridge and up to the other landings in either order. Use numbered replies. The first surface takes the only clear impression. Left and Right in the browser change the light without answering. Earlier records stay available. On your return, inspect each room and check who has the original.

## Developer setup

Use [the current OpenCode handoff](OpenCode_First_Fitting.txt). Keep your existing assets, saves and changes. Use an independent checkout on E: if your local branch has diverged. The primary project is Gannet67/Gannet.uproject. For heavy assets follow [Salt Steps](SALT_STEPS.md) and the V77 and V78 staging instructions it links to. The Git branch includes source, generated narrative tables and the portable browser build. It excludes the heavy V75 native export kit. Recover missing art directories only from the original kit or existing art installation. Keep older sources out of the current checkout.

Use Node 24 and VS 2022 x64 Developer PowerShell. Run commands in order, resolving any failed check before proceeding with its dependants. Use the actual UE installation path.

```powershell
npm.cmd ci --include=optional
npm.cmd run check:preview
npm.cmd run test:fitting
npm.cmd run test:city
npm.cmd run check:native-story
npm.cmd run build
npm.cmd run check
npm.cmd test
py -3 -B prepare_salt79.py --sources
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Undertow79_test.cpp /Fe:undertow79.exe
.\undertow79.exe
cl.exe /std:c++17 /EHsc /utf-8 Needle80_test.cpp /Fe:needle80.exe
.\needle80.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

Stage only missing export sets. Use the V79 importer, Gannet67/import_salt79.py, in the editor after preflight. V80 adds no external meshes or texture downloads. The new C++ props reuse simple meshes already loaded by the pawn. The paper, wool, witness marks and return states in the HUD use native drawing calls. The Three.js version has its own prop models and separate canvas close-ups. The two renderers share story data and tests for reply ordering.

### Edit and verify

- Edit needle80.mjs and run `node makeNeedle80.mjs`. It emits Needle80.inl for the four previous decisions and two ways of describing the hand. Keep reply order stable. The native saves store reply indices.
- Edit market80.mjs, lens80.mjs, fittings80.mjs, swatch80.mjs and fitting80.html for the browser experience. Regenerate the portable preview with `node makeFittingPreview80.mjs`. It links the archived V75 dependency block and newer editable modules. Rebuild with esbuild for changes to inherited modules.
- testFittingCity80.mjs drives the city, casts rays, follows lift routes, switches records, imports V77 through V80 and separates trial and main saves. It simulates DOM, canvas, storage and GPU submissions. Check real rendering separately.
- Run Needle80_test.cpp with assertions enabled. Check both sample shortcuts from earlier editions and a campaign carried forward from Undertow79. Enter a lift midway through the case. Reload at each landing. Try both orders, inspect earlier records and verify that no paper appears on the wrong floor. Check the street fallback in a separate project copy.
- In PIE, capture S1, S3 and N2 at the same camera poses on the RTX 4090. Look for blocked views, hovering props, light leaks, unreadable text and frame spikes. Record what actually ran.

The conversations use text and prop close-ups. Inez and Rowan do not yet have full character performances or recorded dialogue. The native set dressing is a first pass with simple material instances. The final screen appearance, actual Unreal compilation and hardware timing require local verification.
