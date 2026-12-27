# The House Light | Story edition

An optional follow-up to The Third Weight. At the Low Tide Cinema a relief fitter wants a second opinion about a training print. Your earlier ruling changes his position before you say a word.

## Play offline on Windows

Download [House_Light_Story.html](play/House_Light_Story.html) from this branch. Use the download button on the GitHub file page and open the saved HTML in a local browser. The one file contains the English text, silent projection illustrations, controls and save logic. It does not need a server, npm, Unreal or a network connection.

The default sample starts after one of the four possible rulings at West Pier. For your own case, export a V75 market save through N in the main browser game after closing The Third Weight. In this edition, open **Case files and replay** and select **Load a case**. The reader extracts the outcome from the recorded answers for the last two episodes. It never writes to that game file. Sample cases can be selected from the same menu.

- Use numbered replies. The projector accepts Left and Right, the slider or the two buttons. Press 1 to thread the selected section.
- Visit any of the four stations to read the local evidence. G resumes the current lead. After the screening, revisit the stations to see what changed.
- Progress is saved under a separate local browser key. Export a visit to carry it between computers. These smaller files belong to this edition. They do not replace the browser game's market JSON or the native Unreal file.
- Select **Pause image** to stop the projection motion. The illustration also honors reduced motion preferences.

## Scope

This branch preserves the V75 city and adds a self-contained interactive episode with an illustrated screening room. The 3D cinema, new character meshes, native scene controller, seat animation and replacement road are outside this branch. The C++ dialogue table is ready for integration. It is separate from the current V75 pawn. The Unreal project still needs a Windows editor build and its binary assets from the matching full kit.

## Development

The source of truth for the episode is house76.mjs. The preceding investigation is in works75.mjs. makeHouse76.mjs generates Gannet67/Source/Gannet/House76.inl for House76.h. Never change old reply IDs. Regenerate the table and the inline story when editing dialogue. The HTML test exercises the actual controller with simulated DOM, storage and keyboard events. It does not evaluate rendered pixels.

```powershell
node makeHouse76.mjs --check
node makeHouseLightStory.mjs --check
node --test house76_story_test.mjs house76_controls_test.mjs
```

A standalone C++17 check can be built from Gannet67 in a Visual Studio developer shell with `cl /std:c++17 /EHsc /utf-8 House76_story_test.cpp`. Run the resulting test executable. The screen and control scripts need no changes to Gannet.uproject.

For the next native integration, first retain the V75 case format. Add the film log as an optional suffix after Register75, with the wheel position at the projection gate. Validate with House76::Restore and reject a wheel outside that gate. Leave earlier saves untouched, test all four prior decisions, and verify both entrances at 24, 60 and 144 Hz. Keep source and binary kits separate until the south-facing entrance, screen and cast are present.
