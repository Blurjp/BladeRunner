"""Check and bundle the exact spoken lines and lip timings for Room Tone."""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    data = read("roomtone32")
    clips = [item[-2:] for item in data["items"] + data["consequences"]]
    clips += [data[k] for k in ("vote", "intro", "gate", "private")]
    clips += [line for ending in data["returns"] for line in ending]
    assert len(clips) == len(set(text for _, text in clips)) == 25
    assert all(str(actor) in data["cast"] for actor, line in clips)
    clips.extend(read('shortcount32')['witnesses'])
    return {linekey(actor, line): (actor, line) for actor, line in clips}


def audio32():
    bank, lines = read("timing32"), dialogue()
    assert set(bank) == set(lines)
    result = {}
    for key, (_, text) in lines.items():
        audio = Path("voices32", key + ".mp3").read_bytes()
        timing = bank[key]
        marks, duration = timing["track"], timing["duration"]
        assert len(audio) > 2048 and len(marks) >= 4 and len(marks) % 2 == 0
        assert marks[0] == 0 and marks[-2] < 100 * duration
        assert all(a < b for a, b in zip(marks[::2], marks[2::2]))
        assert all(0 <= pose < 8 for pose in marks[1::2])
        result[text] = [base64.b64encode(audio).decode(), marks, duration]
    Path("audio32.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Room Tone", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio32()
