# RTX 4090 playtest | Vale 66

Measure **one repeatable camera pass** in the Unreal project that will ship the scene. The Vale kit supplies three static meshes. You supply the test level, route and lighting. The numbers below are proposed acceptance thresholds. No RTX 4090 measurements are included.

## Capture the same work

1. Import the cars using [VALE_STUDIO.md](VALE_STUDIO.md). Place Cinder by a wet kerb, Patrol under a bright sign and Meridian in shadow. Keep the traffic, reflections, fog and rain settings fixed.
2. Make a 95-second real-time camera sequence. Spend 30 seconds approaching Cinder at headlight height, 30 crossing the reflective street, 20 turning past Patrol and 15 pulling up over Meridian. Use a fixed route and camera timing. Check wheel contact, sparkling highlights, reflection trails and texture pop-in at the same moments each run.
3. Use a standalone Development build. A suggested first baseline is 2560 × 1440 at 100% render scale, with dynamic resolution, frame generation, VSync and frame limits off. Record build ID, GPU driver, CPU, RAM, graphics settings, resolution, antialiasing and upscaler. Test 4K or another quality profile in a separate set.
4. Capture the first pass after launching the process as **cold**. This describes first traversal with existing disk caches. Repeat twice in that process as **warm**, saving a different CSV per pass. Keep the start and stop marks identical. Retain first encounters, streaming and shader hitches. Avoid capturing menu time.

In a build with [Epic's CSV Profiler](https://dev.epicgames.com/documentation/unreal-engine/csv-profiler?application_version=4.27) available, use `csvprofile start` and `csvprofile stop` around each traversal. Check `Saved/Profiling/CSV`. Alternatively use your own frame-duration export. Verify the actual header and unit. Select the elapsed real time for each frame. GPU-only timers, FPS, cumulative timestamps and a fixed simulation step cannot substitute for this measurement.

## Read the captures

Use Python 3.10+ in the extracted folder. The example assumes a column called `FrameTime` in milliseconds. Change both arguments if needed. Input is UTF-8 comma-separated text with a header on line one. Invalid or nonpositive values fail the run.

```bat
py -3 frametime66.py --cold first.csv --warm repeat1.csv --warm repeat2.csv --column FrameTime --unit ms --min-seconds 90 --min-fps 60 --min-low 40 --max-p95-ms 16.7 --max-p99-ms 25 --max-33 2 --max-50 0
```

Each warm pass must meet every specified limit. Cold results are reported separately. Use `--gate-cold` to apply those limits to cold runs too. Omit limits for measurement alone. Exit codes are **0** for successful analysis with no failed checks, **1** for a missed limit and **2** for an input problem.

- Mean FPS is frame count divided by total seconds. p50, p95 and p99 use nearest rank, taking item `ceil(N × percentile / 100)` in ascending duration order.
- 1% low FPS is 1,000 divided by the mean milliseconds of the slowest `ceil(N / 100)` frames.
- Hitch counts include every frame at or above 33.33 ms and 50 ms. A 50 ms frame counts in both. Consecutive slow frames count individually.

The text report lists the five longest hitches with physical CSV lines, one-based frame numbers and elapsed offsets from capture start. Add `--json` for every hitch and percentile location. Repeat `--context HeaderName` for relevant CPU, GPU or event fields present in the CSV. Match the worst rows to the camera sequence, change one suspected cost and replay the whole set. The frame-time check and visual inspection answer different questions.

Run `py -3 frametime66_test.py` for synthetic self-tests.
