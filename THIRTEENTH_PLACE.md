# The Thirteenth Place

Haven ordered twelve suppers. Gannet made thirteen. Inez Ward wants a brass check taken across the road. She could do it herself in less than a minute.

## Street edition

Download the raw [Thirteenth_Place.html](play/Thirteenth_Place.html) and open it in a WebGL 2 browser. This single file includes Route Four and Rain Market. The combined edition also includes Wren. Keep your old builds for the separate city campaign.

For your own history, open **N** and import the JSON you exported from a V64–V67 market case, or a completed V63 Four ticket. The story continues after *The Home Line*. Local browser storage may differ across file paths. Export before moving the file or switching chapters.

For a direct start with preset decisions, press **B**, then **6**. This replaces your active case. At the shop press **G** for the first conversation. Walk with **WASD** and drag to look. Get close and press **E** to interact. Use number keys or click a reply. **G** also follows a lead through the lifts. After a flight, use it again on the landing pad.

- **N** displays your notebook and import/export controls. Notes remain after filing.
- **L** opens the street directory or calls a lift. The towers connect on level 2.
- **M** enables local sound. Listen to the press and the delivery bell. All information is available in English text.
- **Z** changes the weather. **U** toggles Ultra. **H** hides the display.
- **F** returns to the car or steps out. **P** boards the Petrel or opens a flight plan. See [The Home Line](HOME_LINE.md) for manual flying.

The brass check, the night window, two witnesses and the table belong to the same investigation. A favour from *The Second Bell* and the way a broadcast was preserved can affect what is available. Changes to an item, the interview order and who speaks on the record can change the filing options. The last conversation remains playable after that choice. Street exploration continues afterward. The number of possible input histories is distinct from the five possible filings.

This is a bounded, stylised real-time district. The new conversations have facial poses and gestures with written dialogue. There is no recorded dialogue for this chapter. The browser street view and Blender inspection renders use different materials and lights.

## Native scene

[The Gannet project](Gannet67/README.md) is a separate Unreal Engine 5.4 C++ adaptation of this case for one interior and its pavement. It has local navigation, interactions, saved decisions and a repeatable camera test. Interviews elsewhere arrive through the shop line. The [asset build](ARCADE_STUDIO.md) exports the web shop and Inez to Blender, FBX and GLB. The studio archive supplies those binaries, which are omitted from version control.

## Rebuild

Use Node 24 with the repository dependencies, Python 3.10+ with Playwright, Chromium and a C++17 compiler. To reproduce an older bundle, use its release branch.

```sh
npm ci
node packTable67.mjs
node packTable67.mjs --wren
node packTable67.mjs --check
node packTable67.mjs --wren --check
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs *66_test.mjs *67_test.mjs
CHROME_BIN=/path/to/chromium python table67_test.py
CHROME_BIN=/path/to/chromium python render67_test.py
node makeGannet67.mjs --check
g++ -std=c++17 -O2 Gannet67/Verify67.cpp -o check67
./check67
python -B Gannet67/report67_test.py
```

Run `node makeGannet67.mjs` after changing the conversation or collision plan. It compiles the direct-start history into the native reply table. Review changes before using an old ordinal save with an edited reply order. The first browser test drives the controllers without drawing the city. The second renders the release files including five camera positions in the combined edition. Use `SHOTS=/tmp/market WIDTH=1360 ULTRA=1` for HUD-free comparison frames. These tests provide functional coverage. Measure actual performance separately on the target PC.
