"""Assemble the spoken Request Stop. Rebuilding the game only needs
the checked-in recordings, timing file and Python standard library.
"""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    exact = {}
    clips = {}
    for label, row in read("request40")["lines"].items():
        actor, text = row
        assert actor in (1, 13, 14, 19, 65, 66), label
        assert isinstance(text, str) and text and text.strip() == text, label
        # The in-game player is indexed by exact subtitle, including punctuation.
        assert exact.setdefault(text, actor) == actor, (label, text)
        key = linekey(actor, text)
        assert clips.setdefault(key, (actor, text)) == (actor, text), label
    assert clips
    return clips


def audio40():
    bank, lines = read("timing40"), dialogue()
    assert set(bank) == set(lines), set(bank) ^ set(lines)
    result = {}
    for key, (_, text) in lines.items():
        raw = Path("voices40", key + ".mp3").read_bytes()
        track = bank[key]["track"]
        duration = bank[key]["duration"]
        assert len(raw) > 1024 and len(track) >= 4 and len(track) % 2 == 0, key
        assert track[0] == 0 and track[-2] < duration * 100, key
        assert all(a < b for a, b in zip(track[::2], track[2::2])), key
        assert all(0 <= v < 8 for v in track[1::2]), key
        result[text] = [base64.b64encode(raw).decode(), track, duration]
    Path("audio40.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Request Stop", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio40()
