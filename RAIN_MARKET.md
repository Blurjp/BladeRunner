# Rain Market

It’s still dark when the workers come off shift. Under the wiper of a borrowed car is a receipt for a trip nobody remembers taking.

[**Rain_Market.html**](play/Rain_Market.html) is a self-contained street and coach game. Download the raw file and open it in a hardware-accelerated WebGL 2 browser. It starts in a Vale 08 outside Pilot Marine. For the case, press **G** or choose the address in the lower corner. There is no countdown.

## Driving and walking

| Input | Action |
| --- | --- |
| W / S | Drive forward or reverse. Walk forward or back on foot. |
| A / D | Steer or sidestep. Use left and right arrows to turn while walking. |
| Drag | Orbit the car or turn on foot. Double-click to restore the camera. |
| C / X | Cycle four exterior and bonnet views or reset to the chase view. |
| Space / Shift | Brake or run on foot. |
| V | Select a vehicle while stopped and seated. The street must have enough clearance. |
| F | Get out or walk back and get in. |
| G / E | Approach the next address, interact, or read the next line. Choose numbered replies. |
| Z / U | Change weather or toggle Ultra. |
| M / H | Toggle procedural street sound or hide the display. Double-tap to bring it back. |
| N / Esc | Open the journal or the main menu. Close an open panel. |
| R | Recover the vehicle at Pilot Marine. The case stays intact. |

On a touch display, steer with the arrow pad, brake with the square, drag to look and tap the next address. Use **Menu** for sound, quality, recovery, saves and the coach. The walking guide plans around fixtures and can replan around stopped vehicles. Move manually to interrupt it.

When a lead calls for the east scale, use **F** to return to the vehicle. Drive east on the side of the street with the orange lamps and stop between the two blue rails. If starting from the original kerb lane, **G** can help with the approach. Steer or brake to cancel. The reader locks to the vehicle under test until the scan has been settled.

## Continuing a journey

- The street is available on its own. To bring earlier decisions, open **Route Four**. Complete a journey and use **Rain Market** while the arrival screen is still open. The optional combined build includes the previous Wren waterfront player in the coach menu.
- Use **N** to export a backup or import a market save or a completed V63 coach ticket. You can cancel before replacing progress. Market saves keep the car, location, weather, previous ticket and case log. Speed resets and through traffic restarts after loading.
- One market visit is stored locally per browser file when available. Save a JSON copy before changing device, moving the file or starting another case. Coach and Wren saves use separate slots. A market case does not write back to those chapters or the main city campaign.

## Scope

The night road is a bounded section of Last Lock, approximately 207 metres between flood barriers. Its twelve storefronts have accessible thresholds, with differing interior depths. The street features six selectable vehicles, ten traffic vehicles, thirty-two pedestrian roles, elevated trains, two parked motorcycles and moving reflections. Player vehicles use steering, wet traction, braking, rebound and rigid footprint tests. Walking uses a first-person camera. This edition has no soft-body damage, drivable motorcycles or narrated dialogue. Rain Market is a browser chapter, separate from the six-case Unreal prototype.

The streetscape, signage, businesses and vehicles are original. The coach carries over the existing Night Service artwork. Engine, rain, pedestrian and traffic effects are synthesized locally after the player switches on sound.

## Build and verify

From the project root use Node 22 or later. The browser tests use Python Playwright and Chromium. Set CHROME_BIN to your Chromium executable if it is not at /tmp/chromium.

```sh
npm ci
node packRain64.mjs
node packRain64.mjs --wren
node packRain64.mjs --check
node packRain64.mjs --wren --check
node --test --test-concurrency=1 *64_test.mjs
python market64_test.py --gpu
```

The command with --wren builds The_Ebb_Line_Rain_Market_V64.html locally. The repository ships the smaller street and coach edition. In the fast browser replay the street renderer is replaced by its actual geometry and collision bounds without rasterization. The separate GPU phase opens both final HTML files and exercises the WebGL renderer using SwiftShader. It does not measure performance on a discrete GPU.
