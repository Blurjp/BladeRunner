# The House Light | Low Tide Cinema

A relief fitter runs a cinema on the south side of West Pier. One of his reels has turned up in the wrong tin. The four rulings from The Third Weight change his circumstances. The people on the print have their own terms.

## Browser city

Save [Low_Tide_Preview.html](play/Low_Tide_Preview.html) using the download button on GitHub. Open the local file in a WebGL 2 browser. It carries its own assets and uses the V75 runtime with the V76 city modules. The earlier [illustrated case](play/House_Light_Story.html) uses a different save format.

1. N opens notes, import and export. Export your current case before trying any chapter shortcut. B then X starts the sample and replaces the V76 browser slot. A V75 browser case can also be imported. Finish West Pier to get the ticket.
2. G follows the lead. Movement cancels guidance. E inspects a station and L lists the cinema, Lift Works and tower destinations. The doors respond to your position. Walk across Bell Road to visit Alma.
3. At the projector use the arrows, buttons or slider to inspect a strip. Press 1 to thread it. Escape leaves the current interaction and H hides the interface. Return to any station after filing.
4. The V76 slot uses ebb.market.76. A missing slot falls back to V75, then V74 when accessible to the same browser. Transfer with JSON when using another file or browser. The preview and rebuilt V76 files can share a slot. The game replays the recorded replies to validate prerequisites.

## Windows and Unreal

Open [the OpenCode prompt](OpenCode_Low_Tide.txt). See [the Unreal guide](Gannet67/README.md) for UE 5.4 and the V75 exports. The repository holds editable code. Obtain the existing exports from the V75 source kit. The Unreal build uses the original street and adds a pavement screening with engine primitives and a text intercom. The cinema interior, Miles character model and procedural acting in the browser have no native equivalent yet. The new dialogue is unvoiced.

X then Y starts an independent native sample. X then E reopens it. From the sample use X then Tab to resume the campaign. The older chapter shortcuts still replace progress in the selected slot. G guides you. E interacts, Tab steps away, N reads the case or switches records at Alma's desk, H changes the framing and F5 saves. Use Left and Right at the gate followed by 1 or E. The campaign writes Saved/House76.case and the sample writes Saved/House76.sample. Keep WestPier75.case and earlier backups.

## Source and validation

Use Node 24 at the repository root. Build before checking output. The normal esbuild targets are play/House_Light.html and The_Ebb_Line_House_Light_V76.html. The preview has a separate package-free builder that reads a frozen V75 dependency block from play/Third_Weight.html. Its symbol mapping depends on that exact archive. Use the standard build for source changes. Do not edit release HTML directly.

```powershell
npm.cmd ci --include=optional
npm.cmd run build
npm.cmd run check
npm.cmd run check:native-story
npm.cmd run test:cinema
npm.cmd run test:city
npm.cmd test
node makeCinemaPreview76.mjs --check
```

Run the standalone test in a Visual Studio developer shell from Gannet67.

```powershell
cl.exe /std:c++17 /EHsc /utf-8 Stage76_test.cpp /Fe:stage76.exe
.\stage76.exe
```

The browser collision and route check in house76_test.py also needs Playwright and a local Chromium executable selected through CHROME_BIN. The controller and scene were exercised with a simulated DOM, canvas and renderer. The preview needs real WebGL review. Node builds, native C++ tests, UE compilation, editor import, live play and frame timing require a connected development environment.
