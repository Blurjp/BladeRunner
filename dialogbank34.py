"""Check and bundle the exact spoken lines and lip timings for Dead Letter."""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    clips=read("dead34")["radio"]
    assert len(clips)==len(set(t for _,t in clips))==16
    return {linekey(actor, line): (actor, line) for actor, line in clips}


def audio34():
    bank, lines = read("timing34"), dialogue()
    assert set(bank) == set(lines)
    result = {}
    for key, (_, text) in lines.items():
        audio = Path("voices34", key + ".mp3").read_bytes()
        timing = bank[key]
        marks, duration = timing["track"], timing["duration"]
        assert len(audio) > 2048 and len(marks) >= 4 and len(marks) % 2 == 0
        assert marks[0] == 0 and marks[-2] < 100 * duration
        assert all(a < b for a, b in zip(marks[::2], marks[2::2]))
        assert all(0 <= pose < 8 for pose in marks[1::2])
        result[text] = [base64.b64encode(audio).decode(), marks, duration]
    Path("audio34.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Dead Letter", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio34()
