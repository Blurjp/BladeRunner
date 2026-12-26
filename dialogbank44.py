"""Assemble the spoken lines for The Night Register. Rebuilding the game only needs
the checked-in recordings, timing file and Python standard library.
"""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    exact = set()
    clips = {}
    cases = read("crossing44")
    assert len(cases) == 4
    for i, case in enumerate(cases):
        assert len(case["sites"]) == 4
        for j, site in enumerate(case["sites"]):
            actor = 29 + i * 4 + j
            assert bool(site.get("record")) == (j == 3)
            lines = [site["intro"], site["again"]]
            if j != 3:
                assert len(site["reply"]) == 2 and len(site["after"]) == 3
                lines += site["reply"] + site["after"]
                if j == 0 and i:
                    assert len(site["callback"]) == 3
                    lines += site["callback"]
            for text in lines:
                assert text.strip() == text and text not in exact
                exact.add(text)
                key = linekey(actor, text)
                assert key not in clips
                clips[key] = (actor, text)
    assert len(clips) == 101
    for actor, text in read("intercom44").values():
        assert actor in (29, 30, 32, 33) and text not in exact
        exact.add(text)
        clips[linekey(actor, text)] = (actor, text)
    return clips


def audio44():
    bank, lines = read("timing44"), dialogue()
    assert set(bank) == set(lines), set(bank) ^ set(lines)
    result = {}
    for key, (_, text) in lines.items():
        raw = Path("voices44", key + ".mp3").read_bytes()
        track = bank[key]["track"]
        duration = bank[key]["duration"]
        assert len(raw) > 1024 and len(track) >= 4 and len(track) % 2 == 0, key
        assert track[0] == 0 and track[-2] < duration * 100, key
        assert all(a < b for a, b in zip(track[::2], track[2::2])), key
        assert all(0 <= v < 8 for v in track[1::2]), key
        result[text] = [base64.b64encode(raw).decode(), track, duration]
    Path("audio44.json").write_text(json.dumps(result, separators=(",", ":")))
    print("The Night Register", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio44()
