# The Other Side of the Glass

An English-language route study for *The Ebb Line*. A coach lifts clear of Last Lock with a mother on the wrong side of the water. A stop sign is visible for the first time in years. Who else can hear you from up here?

### Night Service · V63

Open [**Route_Four_3D.html**](play/Route_Four_3D.html) locally in a WebGL 2 browser. Download the raw file first. Choose **1–4** for a quick start, or bring a completed Wren crossing. Each ticket keeps a separate save.

- Press **C** to cycle through guided, aisle, front and exterior views. Drag to look, press **X** to return to the guided camera or double-click to centre the current view.
- Use **W/S** or the arrow keys to walk along the aisle. **Z** switches weather. **V** switches to or from the windscreen in 3D.
- **U** or the **Standard** button switches to **Ultra**. This uses a larger drawing buffer up to 3,840 pixels wide, a moving 2,048² shadow map and more frequent rendering. Standard reduces GPU load. Both profiles use the same movement clock. Actual frame rates depend on your hardware and browser.
- The **2D** button retains the same ticket, position and decisions. If WebGL fails at startup, the illustrated view opens automatically. The picture below shows that view.
- The optional combined build adds **Board Wren** on the ticket screen. Choose **Wren · Chart** to play on the navigation chart when 3D is slow. Play or import a V61 crossing in either mode, then choose **Return to Route Four** from inside the game. Confirm the passenger before transferring. This copy of Wren uses its own local slot. Old Wren exports still work. Save a JSON backup before moving the file or switching browsers.

The coach, passengers, moving platform, diverging tracks, launch, light and weather are rendered locally. The vehicle follows its timetable. There is no manual steering or live city connection. The combined build includes the waterfront player with subtitles and no voice track. The earlier Unreal project is a separate Windows prototype. See [the Windows setup notes](Unreal/README.md).

### Illustrated edition

[**The_Other_Side_of_the_Glass.html**](play/The_Other_Side_of_the_Glass.html) runs offline. Download the raw HTML file and open it locally. No dependencies, audio or network access are required.

![Vivian in the rear row while the Four waits above Bridge Street](play/Route_Four_Bridge_Street.jpg)

### Arriving from Wren

Finish *The Last Three Windows* in V61. Use **P** in Wren to export a JSON save. A campaign export containing the finished crossing also works. Open **Import Wren or Route Four** on the title screen and choose the file. Confirm the passenger in the preview. This opens a short playable transfer at Last Lock. A fifth save slot keeps it separate from the preset journeys.

The reader replays the earlier story logs. The passenger, ticket, object carried, family decision and earlier promises survive the handoff. Choose where the coach calls and who will be aboard for its first run. The transfer is a condensed scene. It does not include the full depot, stairs, dispatcher or lift.

Your original Wren file stays unchanged. The player keeps only the decisions needed for this journey. Use **Notes → Export Route Four** to back up the ticket. Reopen it with the same import button, even if the browser blocks local saves. This file travels between copies of the coach player. The main city cannot load it.

### Riding the Four

Alternatively choose a preset ticket for Eli or Jo. Each of the four presets starts with a different history and has its own local save. Jo sets the brake at the signals. Between stops she stays at the wheel. Eli can move while the coach travels.

- Press **1–4** or choose a reply. **E** continues a single action.
- Use **← →**, drag the aisle slider or click a destination. If an action is out of reach, the first click walks there. Choose it again when you are ready. Take over manually at any time.
- At the old stop, move until the brass seam and the white mark meet. The distance under the dialogue provides an alternative to visual alignment. The alignment button takes you to the sightline.
- **V** switches between the windscreen and the side window during travel. **Z** cycles through rain, fog and dawn. **N** opens your notes. **Esc** returns to the tickets. The travel button skips only the current stretch of road. All investigations take place at rest without a countdown.
- At the last stop, put the pencil away or stay with your passenger. The reading light and the blind lead to different conversations. A previous arrival remains valid.
- Reopening a ticket resumes the ride if your browser allows local storage for downloaded pages. Replay is available after arrival. The **Memory only** message means progress lasts for this tab.

### Scope

Both players use the same route simulation. It reads a completed V61 story in one direction. It never writes into Wren or the city. The interior cameras and the cabin share a rigid vehicle transform. Travel follows the selected route. Vehicle steering, engine physics, voice performance and a live connection to the full city are outside this study.

Seven existing Higgsfield images supply the harbor, viaduct, morning waterfront, workshop and high-rise surfaces. The base64 JPEG in `glass63.b64` is embedded in the page. The ticket, net, passengers, weather, seat lights, station furniture and controls are drawn at runtime. The screenshot above is from the shipped page.

The ride uses the same coach coordinates as Last Lock. `viaduct63.mjs` provides the vehicle, platform, local/world and lens transforms. `glass63.mjs` derives the dialogue from a validated sequence of choices and aisle positions. `coach63.mjs` controls time, movement and saves. `street63.mjs` and `ride63.mjs` render the route and handle inputs. `transfer63.mjs` reads the earlier passenger record with the published V55–61 narrative modules. It rejects unfinished and mixed saves. It leaves integration with a future full depot save to a separate adapter.

### Rebuild and verify

Run from the repository root with Node 22 or later. Use a complete checkout for the optional waterfront build. The browser test expects Python with Playwright installed and a Chromium executable set with CHROME_BIN. Its default is /tmp/chromium. It uses software WebGL and selects the Wren chart for the transfer. Set WREN_GL63=1 to exercise the full waterfront renderer as well.

```sh
npm ci
node packNight63.mjs
node packNight63.mjs --check
node packNight63.mjs --wren
node packNight63.mjs --wren --check
node fourBody63_test.mjs
node span63_test.mjs
node guest63_test.mjs
python service63_test.py
node packCoach63.mjs
node packCoach63.mjs --check
node viaduct63_test.mjs
node glass63_test.mjs
node coach63_test.mjs
node transfer63_test.mjs
node ride63_test.mjs
```

The physics check samples both centre lines and a conservative body envelope against measured bounds. The story check replays the available choices and rejects invalid visits. The controller check covers walking, interruptions, travel, save restoration and both player roles. The transfer test replays four original starting records, both journey roles and both terminal scenes. The last test exercises the shipped inline script with DOM and canvas test doubles.

The packed page was also checked in Chromium at desktop and phone viewport sizes, including touch input, closing and reopening the tab, a short transfer, the boat sightline, arrival, file export, cancellation and reimport. Actual handset performance and mesh collisions are separate checks.
