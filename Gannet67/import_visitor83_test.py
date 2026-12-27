"""Audit Visitor83Audio on disk and use isolated WAVs for editor and damage tests."""
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch
import wave

import import_visitor83 as visitor
from import_sounding81_test import Editor, Sound

ROOT = visitor.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    ROOT = Path(sys.argv.pop(1)).resolve()

NAMES = ('FX_Before', 'FX_OnTime', 'FX_After', 'FX_Water', 'FX_Key', 'FX_Entry')
PATHS = ['/Game/Ebb/Visitor83/Sound/' + name for name in NAMES]


class VisitorAudio(unittest.TestCase):
    def test_actual_export(self):
        marks = visitor.preflight(ROOT)
        self.assertEqual(set(marks), {name + '.wav' for name in NAMES})
        for filename, mark in marks.items():
            raw = (ROOT / 'Visitor83Audio' / filename).read_bytes()
            self.assertEqual(hashlib.sha256(raw).hexdigest(), mark)


class VisitorImport(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.folder = self.root / 'Visitor83Audio'
        self.folder.mkdir()
        self.record = self.folder / 'effects83.json'
        self.marks = {}
        for index, name in enumerate(NAMES):
            self.write(name + '.wav', value=index)
        self.ue = Editor()

    def write(self, name, channels=1, width=2, rate=48000, frames=96000, value=0):
        file = self.folder / name
        with wave.open(str(file), 'wb') as writer:
            writer.setparams((channels, width, rate, frames, 'NONE', 'not compressed'))
            writer.writeframes(bytes([value]) * channels * width * frames)
        self.stamp(file)

    def stamp(self, file):
        self.marks[file.name] = hashlib.sha256(file.read_bytes()).hexdigest()
        self.record.write_text(json.dumps(self.marks), encoding='utf-8')

    def reject(self):
        with self.assertRaises(RuntimeError):
            visitor.main(self.root, object())
        self.assertFalse(self.ue.events)

    def test_bad_receipts_and_missing_effect(self):
        valid = json.dumps(self.marks)
        for text in ['{', '[]', '{}', json.dumps({**self.marks, 'FX_TooLate.wav': 'x'}),
                     '{"FX_Water.wav":"duplicate",' + valid[1:],
                     json.dumps({**self.marks, 'FX_Key.wav': 'old hash'})]:
            self.record.write_text(text, encoding='utf-8')
            self.reject()
        self.record.write_text(valid, encoding='utf-8')
        (self.folder / 'FX_Key.wav').unlink()
        self.reject()

    def test_even_matching_digests_cannot_mask_invalid_pcm(self):
        file = self.folder / 'FX_Entry.wav'
        for data in (file.read_bytes()[:-64], b'no wave header'):
            file.write_bytes(data)
            self.stamp(file)
            self.reject()
        for fmt in [(2, 2, 48000, 96000), (1, 1, 48000, 96000), (1, 2, 44100, 96000),
                    (1, 2, 48000, 95999), (1, 2, 48000, 120000)]:
            with self.subTest(fmt=fmt):
                self.write(file.name, *fmt)
                self.reject()

    def test_only_new_assets_and_resume(self):
        earlier = '/Game/Ebb/Sounding81/Sound/FX_Bell'
        bell = self.ue.assets[earlier] = Sound(earlier)
        added, kept = visitor.main(self.root, self.ue, earlier=False)
        self.assertEqual((added, kept), (['Visitor83/' + n for n in NAMES], []))
        self.assertEqual(list(self.ue.assets), [earlier, *PATHS])
        for path, name in zip(PATHS, NAMES):
            clip = self.ue.assets[path]
            self.assertEqual(clip.tags[visitor.STAMP], self.marks[name + '.wav'])
        original = dict(self.ue.assets)
        self.ue.events.clear()
        self.assertEqual(visitor.main(self.root, self.ue, earlier=False), ([], added))
        self.assertEqual(self.ue.assets, original)
        self.assertFalse(self.ue.events)
        del self.ue.assets[PATHS[1]]
        created, retained = visitor.main(self.root, self.ue, earlier=False)
        self.assertEqual((created, len(retained)), (['Visitor83/FX_OnTime'], 5))
        self.assertEqual(self.ue.events, [PATHS[1]])
        self.assertIs(self.ue.assets[earlier], bell)

    def test_preserve_conflicts_before_calling_earlier_importers(self):
        api, previous = visitor.adapter(), Mock()
        path = PATHS[-1]
        other = Sound(path)
        other.tags[visitor.STAMP] = 'different'
        with patch.object(visitor, 'adapter', return_value=api), patch.object(visitor, 'load', return_value=previous) as chain:
            for obj in (object(), Sound(path), Sound(path + '_renamed'), other):
                self.ue.assets[path] = obj
                with self.assertRaises(RuntimeError):
                    visitor.main(self.root, self.ue)
                self.assertIs(self.ue.assets[path], obj)
                self.assertFalse(self.ue.events)
            chain.assert_not_called()
            del self.ue.assets[path]
            previous.main.return_value = (['street'], ['quay'])
            added, kept = visitor.main(self.root, self.ue)
            chain.assert_called_once_with('import_sounding81')
            previous.main.assert_called_once_with(self.root.resolve(), self.ue)
            self.assertEqual((added[0], len(added), kept), ('street', 7, ['quay']))

    def test_recheck_after_earlier_import(self):
        api, previous = visitor.adapter(), Mock()

        def changed(root, ue):
            self.write('FX_Entry.wav', value=37)
            return [], []

        previous.main.side_effect = changed
        with patch.object(visitor, 'adapter', return_value=api), patch.object(visitor, 'load', return_value=previous):
            with self.assertRaisesRegex(RuntimeError, 'changed during earlier imports'):
                visitor.main(self.root, self.ue)
            self.assertFalse(self.ue.events)
            self.assertFalse(self.ue.assets)


if __name__ == '__main__':
    unittest.main()
