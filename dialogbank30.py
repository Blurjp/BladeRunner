"""Pack the four night-train interviews, greetings and mutually exclusive returns."""
import base64
import json
from pathlib import Path

from dialogbank25 import cast, linekey, read


def dialogue():
    script = read("radio30")
    ids = script["actors"]
    residents = read("residents18")
    assert len(set(ids)) == 4 and all(residents[i]["id"] == i for i in ids)
    for column in ("actors", "objects", "inspect", "prompts", "visits", "interviews"):
        assert len(script[column]) == 4, column
    assert len(script["after"]) == 3
    lines = {}
    texts = set()

    def add(car, text):
        speaker = ids[car]
        key = linekey(speaker, text)
        # Playback looks up the exact subtitle, including apostrophes.
        assert text.strip() and text not in texts and key not in lines
        lines[key] = (speaker, text)
        texts.add(text)

    for i, greeting in enumerate(script["visits"]):
        add(i, greeting)
    for i, row in enumerate(script["interviews"]):
        assert len(row["ask"]) == len(row["reply"]) == (3 if i == 3 else 2)
        add(i, row["start"])
        for reply in row["reply"]:
            add(i, reply)
    for line in script["after"]:
        add(0, line)
    return lines


def audio30():
    bank = read("timing30")
    lines = dialogue()
    assert set(lines) == set(bank)
    result = {}
    for key, (_, text) in lines.items():
        raw = Path("voices30", key + ".mp3").read_bytes()
        track = bank[key]["track"]
        duration = bank[key]["duration"]
        assert len(raw) > 2048 and len(track) >= 4 and len(track) % 2 == 0
        assert track[0] == 0 and track[-2] < duration * 100
        assert all(a < b for a, b in zip(track[::2], track[2::2]))
        assert all(0 <= v < 8 for v in track[1::2])
        result[text] = [base64.b64encode(raw).decode(), track, duration]
    Path("audio30.json").write_text(json.dumps(result, separators=(",", ":")))
    print("Train clips", len(lines), "seconds", round(sum(z[2] for z in result.values()), 2))


if __name__ == "__main__":
    audio30()
