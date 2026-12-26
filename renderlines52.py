"""Render the optional English synthetic voice stems on Linux. See renderlines30.py
for Kokoro v1 setup. Requires libseccomp and FFmpeg. Run at the project root.
JOBS controls the number of workers. Set RETAKE52=1 to ignore existing takes.
"""
import json
import os
from pathlib import Path
import re
import subprocess
from concurrent.futures import ProcessPoolExecutor, as_completed

from renderpa30 import offline
from dialogbank52 import dialogue

families = (" .!,;:?…", "mpb", "fvw", "uʊoɔʃʒʧʤɒʷʊɹ", "eiɪɛjszɜæ", "aɑʌɐəɚɒɪɐ", "tdnθðl")
folder = Path("voices52")


def init():
    global engine, np, voices
    offline()
    import numpy as np
    import renderlines30 as engine

    engine.init()
    voices = {i: engine.recipes[i] for i in (1,14)}
    bank = engine.k.voices
    voices[67] = (.64 * bank["bf_lily"] + .36 * bank["bf_emma"], .971, "en-gb")
    voices[68] = (.53 * bank["am_liam"] + .47 * bank["am_fenrir"], .948, "en-us")
    voices[69] = (.57 * bank["af_nicole"] + .32 * bank["af_bella"] + .11 * bank["af_heart"], .905, "en-us")
    voices[70] = (.73 * bank["bm_george"] + .27 * bank["bm_daniel"], .931, "en-gb")
    voices[71] = (.58 * bank["bf_emma"] + .42 * bank["bf_isabella"], 1.005, "en-gb")
    voices[72] = (.68 * bank["af_sarah"] + .32 * bank["af_nicole"], .957, "en-us")
    voices[73] = (.68 * bank["am_michael"] + .32 * bank["am_echo"], .953, "en-us")
    voices[74] = (.62 * bank["bf_alice"] + .38 * bank["bf_lily"], .907, "en-gb")
    voices[75] = (.66 * bank["bf_isabella"] + .34 * bank["bf_alice"], .981, "en-gb")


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
    prev = Path("timing52.json")
    cache = json.loads(prev.read_text()) if prev.exists() and not os.getenv("RETAKE52") else {}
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
    return timing


if __name__ == "__main__":
    os.environ["OPENBLAS_NUM_THREADS"] = os.environ["OMP_NUM_THREADS"] = "1"
    build()
