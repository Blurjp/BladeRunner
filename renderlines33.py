"""Optional Linux offline render. Uses the cast and model files described in
renderlines30.py. Also requires libseccomp and FFmpeg. Run from the repo root.
"""
from pathlib import Path
import json
import os
import subprocess

from renderpa30 import offline
from dialogbank33 import audio33, dialogue


def build():
    offline()
    import numpy as np
    import renderlines30 as engine

    engine.prepare()
    engine.init()
    for actor, a, b, mix, speed in [
        (61, "af_bella", "af_heart", .51, .94),
        (63, "af_nova", "af_heart", .47, .94)
    ]:
        while len(engine.recipes) <= actor:
            engine.recipes.append(None)
        engine.recipes[actor] = (engine.k.voices[a]*(1-mix) + engine.k.voices[b]*mix,
                                 speed, 'en-gb' if a.startswith("b") else 'en-us')
    folder = Path("voices33")
    folder.mkdir(exist_ok=True)
    prev = Path("timing33.json")
    cache = json.loads(prev.read_text()) if prev.exists() and os.getenv("KEEP_TAKES33") else {}
    timing = {}
    families = [" .!,;:?…", "mpb", "fvw", "uʊoɔʃʒʧʤɒʷʊɹ", "eiɪɛjszɜæ", "aɑʌɐəɚɒɪɐ", "tdnθðl"]
    for key, (actor, line) in dialogue().items():
        if key in cache and (folder / (key + ".mp3")).is_file():
            timing[key] = cache[key]
            continue
        style, speed, lang = engine.recipes[actor]
        clean = line.replace("’", "'").replace("Eli", "Ee-lie").replace("Mika", "Mee-ka")
        phones = engine.k.tokenizer.phonemize(clean, lang)
        phones = "".join(c for c in phones if c in engine.k.tokenizer.vocab)
        tokens = engine.k.tokenizer.tokenize(phones)
        assert len(phones) == len(tokens) < 508
        audio, lengths = engine.k._infer(tokens, engine.k._style_for(style, len(tokens)), speed)
        assert len(lengths) == len(phones) + 2 and np.isfinite(audio).all()
        active = np.flatnonzero(np.abs(audio) > .006)
        first = max(0, int(active[0]) - 2200)
        last = min(len(audio), int(active[-1]) + 4400)
        samples = audio[first:last].copy()
        samples *= min(.092 / np.mean(samples ** 2) ** .5, .94 / np.max(np.abs(samples)))
        samples[:120] *= np.linspace(0, 1, 120)
        samples[-240:] *= np.linspace(1, 0, 240)
        marks = []
        for char, before in zip(" " + phones + " ", np.cumsum(lengths) - lengths, strict=True):
            pose = next((j for j, letters in enumerate(families) if char in letters), 7)
            if char in "ˈˌːˑ" and marks:
                pose = marks[-1]
            tick = max(0, round((before * len(audio) / sum(lengths) - first) / 240))
            if tick * 240 >= len(samples):
                break
            if marks and marks[-2] == tick:
                marks[-1] = pose
            elif not marks or marks[-1] != pose:
                marks.extend((tick, pose))
        cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", "24000",
               "-ac", "1", "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "56k",
               "-map_metadata", "-1", str(folder / (key + ".mp3"))]
        subprocess.run(cmd, input=samples.astype("<f4").tobytes(), check=True)
        duration = round(len(samples) / 24000, 4)
        timing[key] = dict(track=marks, duration=duration)
        print(key, duration, line[:36], flush=True)
    Path("timing33.json").write_text(json.dumps(timing, sort_keys=True, separators=(",", ":")))
    audio33()


if __name__ == "__main__":
    os.environ["OPENBLAS_NUM_THREADS"] = os.environ["OMP_NUM_THREADS"] = "1"
    build()
