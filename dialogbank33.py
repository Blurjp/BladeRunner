"""Check and bundle the exact spoken lines and lip timings for Return Address."""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    story=read("post33")
    clips=story["voices"]+story["air"]+story["returns"]+[row[2:] for row in story["results"]]
    clips.extend(story["forwards"]+[story["home"]])
    for actor,(hello,ask,answers) in zip(story["staff"],story["talk"],strict=True):
        assert len(ask)==len(answers)==2
        clips.extend((actor,line) for line in [hello]+answers)
    assert len(clips)==len(set(text for actor,text in clips))==45
    return {linekey(actor, line): (actor, line) for actor, line in clips}


def audio33():
    bank, lines = read("timing33"), dialogue()
    assert set(bank) == set(lines)
    result = {}
    for key, (_, text) in lines.items():
        audio = Path("voices33", key + ".mp3").read_bytes()
        timing = bank[key]
        marks, duration = timing["track"], timing["duration"]
        assert len(audio) > 2048 and len(marks) >= 4 and len(marks) % 2 == 0
        assert marks[0] == 0 and marks[-2] < 100 * duration
        assert all(a < b for a, b in zip(marks[::2], marks[2::2]))
        assert all(0 <= pose < 8 for pose in marks[1::2])
        result[text] = [base64.b64encode(audio).decode(), marks, duration]
    Path("audio33.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Return Address", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio33()
