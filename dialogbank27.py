"""Assemble the Rain Check dialogue and its timed speech from the offline source files."""
from dialogbank25 import read, linekey, cast
from pathlib import Path
import base64
import json


def dialogue():
    story = read('rain27')
    lines = {}

    def add(n, text):
        assert 30 <= n <= 53 and text.strip() == text and text
        key = linekey(n, text)
        assert key not in lines
        lines[key] = [n, text]

    add(*story['opening'])
    stops = story['stops']
    assert len(stops) == 6 and len({n for row in stops for n in row['cast']}) == 12
    for row in stops:
        assert all(len(row[k]) == 2 for k in ('cast', 'lines', 'echo', 'actions', 'answer'))
        for speaker, pair, answer in zip(row['cast'], row['lines'], row['answer']):
            assert len(pair) == 2
            for phrase in pair:
                add(speaker, phrase)
            add(speaker, answer)
        for phrase in row['echo']:
            add(row['cast'][0], phrase)
    assert len(story['endings']) == 3
    for ending in story['endings']:
        assert len(ending['lines']) == 2
        for n, text in ending['lines']:
            add(n, text)
    return lines


def embed27():
    cues = read('timing27')
    lines = dialogue()
    assert lines.keys() == cues.keys()
    bank = read('audio26')
    for key, (n, text) in lines.items():
        clip = Path('voices27', key + '.mp3').read_bytes()
        cue = cues[key]
        track = cue['track']
        duration = cue['duration']
        assert len(clip) > 1800 and duration > .25
        assert len(track) >= 4 and len(track) % 2 == 0
        assert track[0] == 0 and track[-2] < duration * 100
        assert all(t < u for t, u in zip(track[::2], track[2::2]))
        assert all(0 <= v <= 7 for v in track[1::2])
        assert text not in bank[n]
        bank[n][text] = [base64.b64encode(clip).decode(), track, duration]
    with Path('audio27.json').open('w') as out:
        json.dump(bank, out, separators=(',', ':'))
    print('Rain Check clips', len(lines), 'seconds', round(sum(a['duration'] for a in cues.values()), 1))


if __name__ == '__main__':
    embed27()
