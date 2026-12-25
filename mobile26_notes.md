# South Port night service

The open city supports five craft. Pick up a transmission by crossing the cyan marker, or press G to delegate the current leg to the pilot. A second press of G or a movement input returns control. The map lets you enter a nearby stop or revisit an address you have heard before. The city remains navigable past the six story addresses.

## Navigation

The city renderer keeps a moving grid of 64 parcels. Its global coordinates use metres in the XZ plane. The first signal lies 160 m north of the origin. Each successive relay alternates between a seeded east or west leg and a northbound leg. The six illuminated shopfronts face their incoming streets. They are drawn with their own signs, mechanical light patterns and glow on the surface.

The pilot steers along centre lines and turns at intersections. It slows on the approach and releases the controls at each stop. Low-speed lateral clearance helps a craft parallel to a quay or a wall. An aircraft can climb above the roof line to rejoin the route. Navigation uses the same vehicle collision bounds as manual control. The simulation steps at intervals of at most 1/60 s. Loading a save or explicitly returning to a stop may reposition the craft immediately.

The player craft interacts with buildings, quays and rooftop equipment. The night cabs are visual traffic. They use alternating junction phases and lift onto a passing lane near the player's vehicle. They do not inflict collision damage. The cabin and street interiors are separate playable spaces. The entrance signs, decorative street furniture and passing traffic have no individual collision shapes.

## Integration

- The route controller owns the city log and hull records. The open city provides its position and odometer to that controller. A restored craft starts stationary. If its new hull cannot occupy the saved space, the city moves it up above the roof or to the nearest clear intersection.
- Use the global function waypoint26 with a zero-based signal index. The result gives the same X and Z coordinates as the on-screen radar.
- The open25 object exposes snapshot, setPilot and returnTo methods, and position, target, heard, pilot and district getters. The signal callback runs at the end of an update with the original marker index and coordinates. It can therefore pause or save the city without recording a partially updated target.
- Travel to an earlier address preserves signal count, target, damage and odometer. It rejects any index outside the first six discovered addresses and never invokes the arrival callback.

## Checks

From a built working copy with npm dependencies installed, run the following commands.

~~~sh
node mobile26_manual.mjs
node mobile26_pilot.mjs
node mobile26_detour.mjs
CHROME_BIN=/tmp/chromium python3 mobile26_view.py
~~~

The Node checks use the production controller and a no-op texture loader. The manual test completes seven consecutive signals with simulated keyboard input. The pilot test checks eight arrivals, a return to the first address after reaching the fifth, resuming in transit, saves at stops, cancellation and pause. The detour test covers narrow clearances, rooftop recovery and changing vehicles. The browser check requires Python Playwright and Chromium. It draws the city and radar, tests the five vehicles and camera modes and writes local review frames under the temporary directory.
