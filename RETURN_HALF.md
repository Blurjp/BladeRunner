# The Return Half | V77

Gabriel Vega used to punch tickets. One afternoon he brings two halves of a cinema booking to the piano on Salt Terrace. He wants to know what he's agreed to. Miles, working the box office across the water, remembers the arrangement differently.

## Play in the browser

Download [The_Return_Half.html](play/The_Return_Half.html) with GitHub's raw file download. Open the local file in a WebGL 2 browser. No server or npm install is required for this preview.

* N opens the journal. Choose Export case before using shortcuts. B then J starts Gabriel's case with a sample history and replaces the current V77 browser slot. B then X starts the preceding screening instead. Finish that case to meet Gabriel with your own history.
* G follows the current lead. Move to take over. E inspects or talks. Use number keys for replies, Escape to leave, L for the directory and H to hide or restore the interface. Visit both locations again after making a decision.
* N also lets you import the market JSON exported by V75, V76 or V77. The new slot is ebb.market.77. Local storage may be isolated by browser or file. Export before moving or replacing a file. Unreal saves and the standalone illustrated case have independent formats.

## Windows source checkout

Use the [OpenCode handoff](OpenCode_Return_Half.txt). Work in an unused folder on E: on branch the-return-half of https://github.com/Blurjp/BladeRunner.git. Keep your V75 kit, current working tree, Content and saves intact. For Unreal, locate The_Ebb_Line_Source_V75.zip or its existing extraction. Verify the original using SOURCE_SHA256.txt where available. Restore only missing export folders with their relative paths under Gannet67 and DevArt71. Follow import_works75.py and its predecessor importers for the full list. This repository excludes heavy exports and editor-generated assets.

Use Node 24 in the repository root. The preview build uses the existing licensed browser runtime in play/Third_Weight.html together with the V76 and V77 modules. The regular build bundles editable source with esbuild.

```powershell
npm.cmd ci --include=optional
npm.cmd run check:preview
npm.cmd run test:city
npm.cmd run test:cinema
npm.cmd run check:native-story
npm.cmd run build
npm.cmd run check
npm.cmd test
```

The city test constructs Three geometry and drives the preview through the keyboard and controller. It also casts rays at Gabriel and both ticket surfaces, checks the perforations, and tests the view around the dialogue panel at 2560×1440, 1024×768, 844×390 and 390×844. DOM, canvas, storage and rendering are simulated. Also smoke-test play/Return_Half.html from the regular build and The_Ebb_Line_Return_Half_V77.html with a real browser. Run node makeReturnPreview77.mjs after editing browser modules to regenerate the downloaded preview. Changes to inherited runtime modules require a refreshed base or the full esbuild build.

## Native geometry and art

Use a fresh test checkout, Blender 4.3 with NumPy and Pillow available in its Python environment, a Python 3 launcher and a Visual Studio 2022 C++ game development environment. Pass your actual paths. The canvas dependency is only required for native art generation. Install it locally in the disposable checkout if absent.

```powershell
npm.cmd install --no-save --package-lock=false @napi-rs/canvas
py -3 prepare_cinema77.py --blender "E:\Blender\blender.exe" --install
py -3 prepare_cinema77.py --check Gannet67
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

Without --install, the script stages files under Gannet67/Prep77 in a fresh timestamped directory. Add --preview to request Blender renders. It checks the cinema, Miles, alternate street, frame sheets and material inputs before moving new folders. An occupied Miles, Cinema or CinemaRoad folder blocks installation. Preserve it and stage separately. Use the Blender files and intermediate data in Prep77 to inspect scale, lighting and the six authored expression and movement controls for Miles.

In Unreal Editor run Tools → Execute Python Script and select Gannet67/import_cinema77.py. This chains the V75 import and installs three new meshes under /Game/Ebb/Cinema77. Expect 40 meshes including preserved imports and 17 earlier audio assets on a clean setup. Check actual paths, dependencies, material slots and logs. For an initial test with just the V75 exports, run import_works75.py and verify 37 meshes and 17 audio assets. The cinema falls back to a street performance. Do not delete artist edits to resolve conflicts.

Open Entry and use Play In Editor. The environment is assembled at runtime. Look for the cinema readiness message in the output log. Walk across Bell Road, through the cinema doors, around the seats and to the booth. Check moving reels, light spill and each print. Walk out and come back. Move through both tower lifts, visit all six rooms and try parking near the door.

## Native controls and saves

* X then Y starts a fresh separate sample and replaces the previous sample. X then E resumes it. X then Tab while sampling returns to the campaign. Complete the screening for the new case. The browser chapter shortcut J is browser-only.
* G guides to the lead. WASD cancels guidance. E interacts or calls a lift. Use 0–3 inside a lift and 1–4 in conversations. At the projector choose a reel with Left or Right then press 1. Go to Salt Terrace S3 and follow the ticket. Tab leaves a conversation. N toggles the prior record there. H hides the HUD for a closer look. Press it again to restore the HUD.
* F5 saves off a moving lift. Back up Saved before testing migration. The campaign uses Saved/LowTide77.case and the sample uses Saved/LowTide77.sample. Test copies of House76.case, House76.sample and WestPier75.case in isolation. Check both interior and street versions for a safe arrival and unchanged earlier testimony.

From an x64 developer shell in Gannet67, run the standalone checks with assertions enabled. They do not require Unreal.

```powershell
cl.exe /std:c++17 /EHsc /utf-8 Stage76_test.cpp /Fe:stage76.exe
.\stage76.exe
cl.exe /std:c++17 /EHsc /utf-8 Echo77_test.cpp /Fe:echo77.exe
.\echo77.exe
```

## Scope

The browser has an animated seated Gabriel, animated Miles and two changing physical tickets. The Unreal source has the same case and ticket outcomes. It currently presents Gabriel through text and objects. Miles uses a static mesh with a reactive turn. The six Blender controls are a starting point for native animation. This chapter adds no recorded speech. The source drop requires a local build, import, visual inspection and profiling. Do not infer a successful Unreal build or a measured frame rate from CPU tests.
