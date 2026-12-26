"""Assemble the spoken lines for Second Sunrise. Rebuilding the game only needs
the checked-in recordings, timing file and Python standard library.
"""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    exact = {}
    clips = {}
    data = read('crossing43')
    for case, script in zip(data['cases'], data['script'], strict=True):
        for cue, text in script.items():
            actor = case['cast'][1 if cue.startswith(('B', 'f', 'ride')) else 2 if cue.startswith('C') else 0]
            assert text.strip() == text and text not in exact
            exact[text] = actor
            key = linekey(actor, text)
            assert key not in clips
            clips[key] = (actor, text)
    assert clips
    return clips


def audio43():
    bank, lines = read("timing43"), dialogue()
    assert set(bank) == set(lines), set(bank) ^ set(lines)
    result = {}
    for key, (_, text) in lines.items():
        raw = Path("voices43", key + ".mp3").read_bytes()
        track = bank[key]["track"]
        duration = bank[key]["duration"]
        assert len(raw) > 1024 and len(track) >= 4 and len(track) % 2 == 0, key
        assert track[0] == 0 and track[-2] < duration * 100, key
        assert all(a < b for a, b in zip(track[::2], track[2::2])), key
        assert all(0 <= v < 8 for v in track[1::2]), key
        result[text] = [base64.b64encode(raw).decode(), track, duration]
    Path("audio43.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Second Sunrise", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio43()
