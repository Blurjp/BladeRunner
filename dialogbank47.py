"""Assemble the spoken lines for The Standby Seat. Rebuilding the game only needs
the checked-in recordings, timing file and Python standard library.
"""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    exact = set()
    clips = {}
    for actor, text in read("standLines47"):
        assert text.strip() == text and text not in exact
        exact.add(text)
        clips[linekey(actor, text)] = (actor, text)
    return clips


def audio47():
    bank, lines = read("timing47"), dialogue()
    assert set(bank) == set(lines), set(bank) ^ set(lines)
    result = {}
    for key, (_, text) in lines.items():
        raw = Path("voices47", key + ".mp3").read_bytes()
        track = bank[key]["track"]
        duration = bank[key]["duration"]
        assert len(raw) > 1024 and len(track) >= 4 and len(track) % 2 == 0, key
        assert track[0] == 0 and track[-2] < duration * 100, key
        assert all(a < b for a, b in zip(track[::2], track[2::2])), key
        assert all(0 <= v < 8 for v in track[1::2]), key
        result[text] = [base64.b64encode(raw).decode(), track, duration]
    Path("audio47.json").write_text(json.dumps(result, separators=(",", ":")))
    print("The Standby Seat", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio47()
