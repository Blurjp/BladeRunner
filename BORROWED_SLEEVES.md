# Borrowed Sleeves

A woman takes the long way home after her shift because her husband is in every car on the waterfront. Across the street from Gannet Bakery, the laundry has returned a driver's coat with two plugs inside the collar.

## Play the street edition

Download the raw [Borrowed_Sleeves.html](play/Borrowed_Sleeves.html) and open it locally in a WebGL 2 browser. The market release contains Route Four. The combined HTML also carries Wren. The earlier city campaign remains a separate build.

**Keep your own decisions.** Open the old version and export your case under **N**. Open V68, press **N** and import the JSON. Market saves from V64 to V68 and completed Route Four tickets from V63 are supported. The new case begins when you finish *The Thirteenth Place*. A previous choice can change a character's willingness to help you later.

**Start at the laundry.** Press **B**, then **7** to replace the local market case with an example past. The guide starts at the pavement, with a Cinder parked across the road from Pearl. **B → 6** starts one chapter earlier.

- **WASD** walks or drives. Drag to look. **F** gets in or out of a car. **V** selects a different vehicle while stopped inside it.
- **G** leads to the next stop and **E** interacts. At the vehicle, step outside. The lead follows the current fleet vehicle even after parking it on the other side of town. The reader fits all six ground vehicles. The parked vehicle is always derived from your saved position.
- **L** opens the lift or directory. June meets you on level 2. Follow your lead across the bridge if you are in the opposite tower.
- **M** toggles local sound. On two recorded lines it also enables automatic playback. Use the individual voice buttons to listen without enabling street sounds. **N** allows replay of recovered channels after the inspection. Both tracks travel inside the offline build. The other lines are presented in English text.
- **Z** changes rain, fog and daybreak. **U** toggles high-quality rendering. **H** hides the interface. Watch the street lamps reflected in the water on the side glass.
- **P** boards the Petrel. See [The Home Line](HOME_LINE.md) for controls. This chapter can be completed on foot.

The coat, claim slip, carousel status and vehicle reader follow the investigation. Five outcomes are available across different routes. Visit order and how much of the lesson survives affect which are offered. You can keep exploring after making the last choice. The final vignette is narrated. The browser does not simulate an eleven-bend bridge drive or provide a fully explorable skyline.

## Native project

[Unreal setup](Gannet67/README.md) and [asset build](CROSSING_STUDIO.md) cover the separate UE 5.4 street scene. The seven Blender, FBX and GLB sets live in the studio archive. The source tree includes the generators. The native project covers one crossing, two businesses and two linked cases. It uses a stationary car display and adapts remote interviews to the local set.

## Reproduce and verify

Use the locked Node 24 dependencies, Playwright for Python, a Chromium binary and a C++17 compiler. The three Python controller and render checks use CHROME_BIN.

```sh
npm ci
export CHROME_BIN=/path/to/chromium
node packCoat68.mjs
node packCoat68.mjs --wren
node packCoat68.mjs --check
node packCoat68.mjs --wren --check
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs *66_test.mjs *67_test.mjs *68_test.mjs
python -B coat68_test.py
python -B lesson68_test.py
python -B render68_test.py
node makeCrossing68.mjs --check
g++ -std=c++17 -O2 Gannet67/Verify67.cpp -o check68
./check68
```

The two controller tests use the production logic with a replacement drawing function. The render check loads both real release HTML files. For comparison captures, set SHOTS to a path prefix and use WIDTH=1440 and ULTRA=1. The original recordings are part of voices68.mjs. The native importer checks both SoundWave sources before loading them. Run `node makeCrossing68.mjs` when editing the dialogue. Its generated table shares suffixes and keeps separate histories only when earlier decisions affect later scenes. Keep previous branches to reproduce older builds.
