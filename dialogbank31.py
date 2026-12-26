"""Check and bundle the exact spoken lines and lip timings for The Fourth Wheel."""
import base64
import json
from pathlib import Path

from dialogbank25 import linekey, read


def dialogue():
    script = read("cues31")
    names = read("residents18")
    speakers = script["actors"]
    fields = {"start": 1, "signals": 3, "dock": 1, "evidence": 1,
              "question": 1, "replies": 2, "followup": 2}
    assert set(speakers) == set(fields)
    assert len(set(script["choices"])) == 2
    for actor, name in [(7, "Kai Bennett"), (14, "Mika Frost"), (22, "Tess Quinn")]:
        assert names[actor]["name"] == name
    lines = {}
    unique = set()
    for field, count in fields.items():
        texts, cast = script[field], speakers[field]
        if count == 1:
            texts, cast = [texts], [cast]
        assert len(texts) == len(cast) == count
        for text, speaker in zip(texts, cast, strict=True):
            assert isinstance(text, str) and text.strip() == text and text
            assert speaker in (7, 14, 22)
            if field in ("evidence", "question", "replies"):
                assert speaker == 22
            key = linekey(speaker, text)
            assert key not in lines and text not in unique
            lines[key] = (speaker, text)
            unique.add(text)
    return lines


def audio31():
    bank, lines = read("timing31"), dialogue()
    assert set(bank) == set(lines)
    result = {}
    for key, (_, text) in lines.items():
        audio = Path("voices31", key + ".mp3").read_bytes()
        timing = bank[key]
        marks, duration = timing["track"], timing["duration"]
        assert len(audio) > 2048 and len(marks) >= 4 and len(marks) % 2 == 0
        assert marks[0] == 0 and marks[-2] < 100 * duration
        assert all(a < b for a, b in zip(marks[::2], marks[2::2]))
        assert all(0 <= pose < 8 for pose in marks[1::2])
        result[text] = [base64.b64encode(audio).decode(), marks, duration]
    Path("audio31.json").write_text(json.dumps(result, separators=(",", ":")))
    print("The Fourth Wheel", len(result), "clips",
          round(sum(item[2] for item in result.values()), 2), "seconds")


if __name__ == "__main__":
    audio31()
