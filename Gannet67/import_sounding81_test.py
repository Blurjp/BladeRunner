"""Run after renderHarbour81.mjs. Negative cases use private copies of the WAVs."""
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
import wave

import import_sounding81 as quay

ROOT = quay.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    ROOT = Path(sys.argv.pop(1)).resolve()


class Sound:
    def __init__(self, path):
        self.path = path
        self.tags = {}

    def get_path_name(self):
        return self.path + '.' + self.path.rsplit('/', 1)[1]


class Task:
    def set_editor_property(self, key, value):
        setattr(self, key, value)

    def get_objects(self):
        return [self.clip]


class Editor:
    """Exercise the real import_gannet67 task and class checks without Unreal."""
    SoundWave = Sound
    AssetImportTask = Task

    def __init__(self):
        self.AssetToolsHelpers = SimpleNamespace(get_asset_tools=lambda: self)
        self.EditorAssetLibrary = self
        self.assets, self.directories, self.events = {}, set(), []

    def does_asset_exist(self, path):
        return path in self.assets

    def load_asset(self, path):
        return self.assets[path]

    def does_directory_exist(self, path):
        return path in self.directories

    def make_directory(self, path):
        self.events.append('directory')
        self.directories.add(path)
        return True

    def import_asset_tasks(self, tasks):
        for task in tasks:
            assert task.automated and not task.replace_existing and not task.replace_existing_settings
            assert not task.save and Path(task.filename).is_file()
            assert task.destination_path in self.directories
            path = task.destination_path + '/' + task.destination_name
            assert path not in self.assets
            self.events.append(path)
            task.clip = Sound(path)

    def get_metadata_tag(self, obj, key):
        return obj.tags.get(key)

    def set_metadata_tag(self, obj, key, value):
        obj.tags[key] = value

    def save_loaded_asset(self, obj, only_dirty):
        assert not only_dirty and obj.path not in self.assets
        self.assets[obj.path] = obj
        return True

    def log(self, message):
        pass


class EastQuay(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.marks = quay.preflight(ROOT)
        cls.original = {name: (ROOT / quay.FOLDER / name).read_bytes() for name in quay.FILES}

    def test_rendered_files(self):
        self.assertEqual(set(self.marks), {'FX_Keel.wav', 'FX_Bell.wav', 'FX_Tube.wav'})
        for name, data in self.original.items():
            self.assertEqual(hashlib.sha256(data).hexdigest(), self.marks[name])

    def test_bad_sources_before_editor(self):
        with TemporaryDirectory() as temporary:
            folder = Path(temporary) / quay.FOLDER
            folder.mkdir()
            for name, data in self.original.items():
                (folder / name).write_bytes(data)
            record = folder / 'signals81.json'
            for invalid in [[], {}, {**self.marks, 'Extra.wav': 'x'}, {**self.marks, 'FX_Keel.wav': 'x'}]:
                record.write_text(json.dumps(invalid), encoding='utf-8')
                with self.assertRaises(RuntimeError):
                    quay.main(temporary, object())
            source = folder / 'FX_Tube.wav'
            original = self.original[source.name]
            for payload in [original[:-128], b'bad header']:
                source.write_bytes(payload)
                record.write_text(json.dumps({**self.marks, source.name: hashlib.sha256(payload).hexdigest()}),
                                  encoding='utf-8')
                with self.assertRaises(RuntimeError):
                    quay.main(temporary, object())
            for channels, width, rate, frames in [(2, 2, 48000, 120000), (1, 1, 48000, 120000),
                                                  (1, 2, 44100, 120000), (1, 2, 48000, 119999)]:
                with wave.open(str(source), 'wb') as writer:
                    writer.setparams((channels, width, rate, frames, 'NONE', 'not compressed'))
                    writer.writeframes(bytes(channels * width * frames))
                mark = hashlib.sha256(source.read_bytes()).hexdigest()
                record.write_text(json.dumps({**self.marks, source.name: mark}), encoding='utf-8')
                with self.subTest(format=(channels, width, rate, frames)), self.assertRaisesRegex(RuntimeError, 'PCM'):
                    quay.main(temporary, object())

    def test_standalone_and_resume(self):
        ue = Editor()
        paths = ['/Game/Ebb/Sounding81/Sound/' + n for n in ('FX_Keel', 'FX_Bell', 'FX_Tube')]
        added, kept = quay.main(ROOT, ue, earlier=False)
        self.assertEqual((len(added), kept), (3, []))
        self.assertEqual(list(ue.assets), paths)
        for filename, path in zip(quay.FILES, paths):
            self.assertEqual(ue.assets[path].tags[quay.STAMP], self.marks[filename])
        prior = dict(ue.assets)
        ue.events.clear()
        self.assertEqual(quay.main(ROOT, ue, earlier=False), ([], added))
        self.assertEqual(ue.events, [])
        self.assertEqual(ue.assets, prior)
        del ue.assets[paths[1]]
        created, retained = quay.main(ROOT, ue, earlier=False)
        self.assertEqual((len(created), len(retained)), (1, 2))
        self.assertEqual(ue.events, [paths[1]])

    def test_conflicts_before_salt_and_default_order(self):
        api = quay.adapter()
        ue = Editor()
        earlier = Mock()
        def install_salt(root, editor):
            editor.events.append('salt')
            return ['street'], []

        earlier.main.side_effect = install_salt
        path = quay.DEST + '/FX_Tube'
        with patch.object(quay, 'adapter', return_value=api), patch.object(quay, 'load', return_value=earlier) as chain:
            for obj in (Sound(path), object(), Sound(path + '_other')):
                ue.assets[path] = obj
                with self.assertRaises(RuntimeError):
                    quay.main(ROOT, ue)
                self.assertIs(ue.assets[path], obj)
                self.assertEqual(ue.events, [])
            chain.assert_not_called()
            del ue.assets[path]
            created, kept = quay.main(ROOT, ue)
            chain.assert_called_once_with('import_salt79')
            earlier.main.assert_called_once_with(ROOT, ue)
            self.assertEqual(ue.events[0], 'salt')
            self.assertEqual((len(created), kept), (4, []))


if __name__ == '__main__':
    unittest.main()
