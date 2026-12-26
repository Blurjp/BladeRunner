"""Render the optional English synthetic voice stems on Linux. See renderlines30.py
for Kokoro v1 setup. Requires libseccomp and FFmpeg. Run at the project root.
JOBS controls the number of workers. Set RETAKE43=1 to ignore existing takes.
"""
import json
import os
from pathlib import Path
import re
import subprocess
from concurrent.futures import ProcessPoolExecutor, as_completed

from renderpa30 import offline
from dialogbank43 import audio43, dialogue

families = (" .!,;:?…", "mpb", "fvw", "uʊoɔʃʒʧʤɒʷʊɹ", "eiɪɛjszɜæ", "aɑʌɐəɚɒɪɐ", "tdnθðl")
folder = Path("voices43")


def init():
    global engine, np, voices
    offline()
    import numpy as np
    import renderlines30 as engine

    engine.init()
    voices = {i: engine.recipes[i] for i in (11, 17, 18)}
    bank = engine.k.voices
    # Only the three returning residents share a voice with past scenes.
    for i, a, b, speed in [
            (24, "af_jessica", "af_kore", .983),    # Lydia Rowe
            (25, "bm_fable", "bm_lewis", 1.028),    # Jasper Bell
            (26, "bf_alice", "bf_isabella", .982),  # Clara Hayes
            (27, "am_michael", "am_eric", .927),    # Ezra Miles
            (28, "af_river", "af_heart", .923),     # Maren Locke
            (78, "af_sky", "af_bella", 1.074),      # Florence Ash
            (79, "am_puck", "am_onyx", 1.007),      # Owen Price
            (80, "bf_emma", "bf_isabella", .936),   # Nell Miles
            (81, "bm_daniel", "bm_george", .974)]:  # Arthur Vale
        voices[i] = (.69 * bank[a] + .31 * bank[b], speed, 'en-gb' if a.startswith('b') else 'en-us')


def render(key, actor, line):
    style, speed, lang = voices[actor]
    text = line.translate(str.maketrans({"’": "'", "…": "...", "—": ", ", "“": "", "”": ""}))
    text = re.sub(r"\bEli\b", "Ee-lie", text)
    model = engine.k
    phones = model.tokenizer.phonemize(text, lang)
    phones = "".join(c for c in phones if c in model.tokenizer.vocab)
    tokens = model.tokenizer.tokenize(phones)
    assert 0 < len(phones) == len(tokens) < 508, (key, line)
    audio, lengths = model._infer(tokens, model._style_for(style, len(tokens)), speed)
    assert len(lengths) == len(phones) + 2 and np.isfinite(audio).all()
    if actor == 81:
        # A small natural slowing of the tape. Compute cues against the new length.
        audio = np.interp(np.arange(0, len(audio), .962), np.arange(len(audio)), audio)
    active = np.flatnonzero(np.abs(audio) > .006)
    assert len(active) > 100
    first = max(0, int(active[0]) - 2200)
    last = min(len(audio), int(active[-1]) + 4400)
    samples = audio[first:last].copy()
    samples *= min(.092 / np.mean(samples ** 2) ** .5, .93 / np.max(np.abs(samples)))
    samples[:120] *= np.linspace(0, 1, 120)
    samples[-240:] *= np.linspace(1, 0, 240)
    duration = round(len(samples) / 24000, 4)
    marks = []
    step = len(audio) / sum(lengths)
    for char, before in zip(" " + phones + " ", np.cumsum(lengths) - lengths, strict=True):
        pose = next((j for j, letters in enumerate(families) if char in letters), 7)
        if char in "ˈˌːˑ" and marks:
            pose = marks[-1]
        tick = max(0, round((before * step - first) / 240))
        if tick >= 100 * duration:
            break
        if marks and marks[-2] == tick:
            marks[-1] = pose
        elif not marks or marks[-1] != pose:
            marks.extend((tick, pose))
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", "24000",
           "-ac", "1", "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "56k",
           "-map_metadata", "-1", str(folder / (key + ".mp3"))]
    subprocess.run(cmd, input=samples.astype("<f4").tobytes(), check=True)
    return dict(track=marks, duration=duration)


def build():
    # Prepare once, then isolate each model worker. Cache complete takes by script hash.
    import renderlines30 as engine
    engine.prepare()
    folder.mkdir(exist_ok=True)
    prev = Path("timing43.json")
    cache = json.loads(prev.read_text()) if prev.exists() and not os.getenv("RETAKE43") else {}
    script = dialogue()
    timing = {key: cache[key] for key in script if key in cache and (folder / (key + ".mp3")).is_file()}
    todo = sorted(script.keys() - timing.keys(), key=lambda k: -len(script[k][1]))
    print(len(script), "lines,", len(todo), "pending", flush=True)
    with ProcessPoolExecutor(max_workers=int(os.getenv("JOBS", 2)), initializer=init) as pool:
        pending = {pool.submit(render, key, *script[key]): key for key in todo}
        for completed in as_completed(pending):
            key = pending[completed]
            timing[key] = completed.result()
            print(len(timing), key, timing[key]["duration"], script[key][1][:42], flush=True)
            prev.write_text(json.dumps(timing, sort_keys=True, separators=(",", ":")))
    prev.write_text(json.dumps(timing, sort_keys=True, separators=(",", ":")))
    audio43()


if __name__ == "__main__":
    os.environ["OPENBLAS_NUM_THREADS"] = os.environ["OMP_NUM_THREADS"] = "1"
    build()
