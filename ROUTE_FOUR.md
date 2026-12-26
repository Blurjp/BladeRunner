# The Other Side of the Glass

An English-language route study for *The Ebb Line*. A coach lifts clear of Last Lock with a mother on the wrong side of the water. A stop sign is visible for the first time in years. Who else can hear you from up here?

[**The_Other_Side_of_the_Glass.html**](play/The_Other_Side_of_the_Glass.html) runs offline. Download the raw HTML file and open it locally. No dependencies, audio or network access are required.

### Riding the Four

Choose a ticket for Eli or Jo. Each of the four journeys starts with a different history and has its own local save. Jo sets the brake at the signals. Between stops she stays at the wheel. Eli can move while the coach travels.

- Press **1–4** or choose a reply. **E** continues a single action.
- Use **← →**, drag the aisle slider or click a destination. If an action is out of reach, the first click walks there. Choose it again when you are ready. Take over manually at any time.
- At the old stop, move until the brass seam and the white mark meet. The distance under the dialogue provides an alternative to visual alignment. The alignment button takes you to the sightline.
- **V** switches between the windscreen and the side window during travel. **Z** cycles through rain, fog and dawn. **N** opens your notes. **Esc** returns to the tickets. The travel button skips only the current stretch of road. All investigations take place at rest without a countdown.
- Reopening a ticket resumes the ride if your browser allows local storage for downloaded pages. Replay is available after arrival. The **Memory only** message means progress lasts for this tab.

### Scope

This branch contains an independent Canvas route player and a self-contained crossing. It uses four starting records and its own saves. It does not import a campaign slot or overwrite Wren. The existing campaign build is unchanged. The front view uses a projected deck. Movement follows the fixed route. Vehicle steering, engine physics, voice performance and a live connection to the city scene remain outside this study.

The ride uses the same coach coordinates as Last Lock. `viaduct63.mjs` provides the vehicle, platform, local/world and lens transforms. `glass63.mjs` derives the dialogue from a validated sequence of choices and aisle positions. `coach63.mjs` controls time, movement and saves. `street63.mjs` and `ride63.mjs` render the route and handle inputs. The independent history adapter expects the results of The First Fare and The Last Three Windows. Its contract still needs checking against the integrated campaign.

### Rebuild and verify

Run from the repository root with a recent Node installation.

```sh
node packCoach63.mjs
node packCoach63.mjs --check
node viaduct63_test.mjs
node glass63_test.mjs
node coach63_test.mjs
node ride63_test.mjs
```

The physics check samples both centre lines and a conservative body envelope against measured bounds. The story check replays the available choices and rejects invalid visits. The controller check covers walking, interruptions, travel, save restoration and both player roles. The last test exercises the shipped inline script with DOM and canvas test doubles. Browser layout, mesh collisions and real device performance require separate checks.
