"""Map arrival announcements to their original voices and aligned audio."""
import base64
import json
from pathlib import Path

from dialogbank25 import cast as resident_cast, linekey, read

YUSUF = 15
JUNE = len(resident_cast())


def cast():
    return resident_cast() + [('bf_lily', 'bf_emma', .45, .91)]


def dialogue():
    bank = read('pa30')
    stops = ('Sump Junction', 'Cinder Loop', 'Meridian Rail')
    lines = {}
    for mode, voice in [('commercial', JUNE), ('local', YUSUF), ('heritage', JUNE)]:
        for stop, text in zip(stops, bank[mode], strict=True):
            assert stop in text
            lines[linekey(voice, text)] = (voice, text)
    assert len(lines) == 9
    return lines


def pa30():
    entries = read('patiming30')
    lines = dialogue()
    assert set(lines) == set(entries)
    result = {}
    for key, (_, text) in lines.items():
        clip = Path('pa30', key + '.mp3').read_bytes()
        timing = entries[key]
        marks = timing['track']
        duration = timing['duration']
        assert len(clip) > 2048 and len(marks) >= 4 and len(marks) % 2 == 0
        assert marks[0] == 0 and marks[-2] < duration * 100
        assert all(a < b for a, b in zip(marks[::2], marks[2::2]))
        assert all(0 <= v < 8 for v in marks[1::2])
        result[text] = [base64.b64encode(clip).decode(), marks, duration]
    assert len(result) == 9
    Path('paaudio30.json').write_text(json.dumps(result, separators=(',', ':')))
    print('Announcement clips', len(result), 'seconds', round(sum(q[2] for q in result.values()), 2))


if __name__ == '__main__':
    pa30()
