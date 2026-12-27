"""Run python -B Gannet67/import_rill98_test.py [repo-or-project-folder].

Real V25 bytes are verified. Editor calls are simulated and all generated
files in this test are scoped to temporary directories.
"""
import hashlib
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

import import_rill98 as rill

HOME = rill.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    HOME = Path(sys.argv.pop(1)).resolve()

NAMES = ['T_StormQuay_98', 'T_HighBridge_98']
DEST = '/Game/Ebb/Rill98/Textures'
PATHS = [DEST + '/' + name for name in NAMES]


class Properties:
    def set_editor_property(self, key, value):
        setattr(self, key, value)


class Texture(Properties):
    def __init__(self, path):
        self.path = path
        self.tags = {}

    def get_path_name(self):
        return self.path + '.' + self.path.rsplit('/', 1)[1]


class Task(Properties):
    def get_objects(self):
        return self.results


class Editor:
    Texture2D = Texture
    AssetImportTask = Task
    TextureAddress = SimpleNamespace(TA_CLAMP='clamp')
    TextureMipGenSettings = SimpleNamespace(TMGS_NO_MIPMAPS='none')
    TextureCompressionSettings = SimpleNamespace(TC_DEFAULT='default')

    def __init__(self):
        self.EditorAssetLibrary = self.AssetToolsHelpers = self
        self.assets, self.saved, self.tasks, self.directories = {}, [], [], []
        self.import_hook = None
        self.save_ok = True

    def does_asset_exist(self, name):
        return name in self.assets

    def load_asset(self, name):
        return self.assets[name]

    def does_directory_exist(self, folder):
        return folder in self.directories

    def make_directory(self, folder):
        self.directories.append(folder)
        return True

    def get_asset_tools(self):
        return self

    def import_asset_tasks(self, tasks):
        for task in tasks:
            self.tasks.append(task)
            path = task.destination_path + '/' + task.destination_name
            if path in self.assets:
                raise AssertionError('Import attempted on an occupied destination')
            obj = Texture(path)
            self.assets[path] = obj
            task.results = [obj]
            if self.import_hook:
                self.import_hook(task)

    def set_metadata_tag(self, asset, key, value):
        asset.tags[key] = value

    def get_metadata_tag(self, asset, key):
        return asset.tags.get(key, '')

    def save_loaded_asset(self, asset, only_if_dirty):
        self.saved.append((asset.path, only_if_dirty))
        return self.save_ok

    def log(self, message):
        self.last_message = message


class RillImport(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.payload = rill.preflight(HOME)
        cls.source = rill.project(HOME).parent

    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = self.root / 'Gannet67'
        self.project.mkdir()
        self.staged = self.project / 'Saved' / 'Rill98' / 'Source'
        self.ue = Editor()

    def loose(self):
        folder = self.root / 'visuals25'
        folder.mkdir()
        for i, name in enumerate(NAMES):
            (folder / f'{i}.jpg').write_bytes(self.payload[name])

    def archive(self):
        if not (self.source / 'packs' / 'art25.000').is_file():
            self.skipTest('This checkout has loose V25 images only')
        folder = self.root / 'packs'
        folder.mkdir()
        for index in range(3):
            name = 'art25.%03d' % index
            shutil.copyfile(self.source / 'packs' / name, folder / name)

    def test_source_mapping_and_settings(self):
        self.loose()
        self.assertEqual(rill.preflight(self.root), self.payload)
        self.assertEqual(rill.main(self.project, self.ue), (NAMES, []))
        self.assertEqual(self.ue.directories, [DEST])
        self.assertEqual(self.ue.saved, [(p, False) for p in PATHS])
        for i, (task, name) in enumerate(zip(self.ue.tasks, NAMES)):
            self.assertEqual(task.destination_path, DEST)
            self.assertEqual(task.destination_name, name)
            self.assertTrue(task.automated)
            self.assertFalse(task.replace_existing or task.replace_existing_settings or task.save)
            source = Path(task.filename)
            self.assertEqual(source, self.staged / (name + '.jpg'))
            self.assertEqual(source.read_bytes(), (self.root / 'visuals25' / f'{i}.jpg').read_bytes())
            image = self.ue.assets[PATHS[i]]
            self.assertEqual(image.get_path_name(), PATHS[i] + '.' + name)
            self.assertEqual(image.tags[rill.STAMP], hashlib.sha256(self.payload[name]).hexdigest())
            self.assertTrue(image.srgb and image.never_stream)
            self.assertFalse(image.virtual_texture_streaming)
            self.assertEqual((image.mip_gen_settings, image.compression_settings), ('none', 'default'))
            self.assertEqual((image.address_x, image.address_y), ('clamp', 'clamp'))

    def test_pack_only_then_repeat_and_resume(self):
        self.archive()
        self.assertEqual(rill.preflight(self.project), self.payload)
        self.assertFalse((self.root / 'visuals25').exists())
        self.assertEqual(rill.main(self.root, self.ue), (NAMES, []))
        before = dict(self.ue.assets)
        self.ue.tasks.clear()
        self.ue.saved.clear()
        self.assertEqual(rill.main(self.root, self.ue), ([], NAMES))
        self.assertEqual(self.ue.assets, before)
        self.assertEqual(self.ue.tasks, [])
        self.assertEqual(self.ue.saved, [])
        del self.ue.assets[PATHS[1]]
        self.assertEqual(rill.main(self.root, self.ue), ([NAMES[1]], [NAMES[0]]))
        self.assertEqual(self.ue.saved, [(PATHS[1], False)])
        self.assertIs(self.ue.assets[PATHS[0]], before[PATHS[0]])

    def test_tampering_or_incomplete_pack_changes_nothing(self):
        self.archive()
        part = self.root / 'packs' / 'art25.001'
        with part.open('r+b') as file:
            byte = file.read(1)
            file.seek(0)
            file.write(bytes([byte[0] ^ 1]))
        with self.assertRaisesRegex(RuntimeError, 'Damaged'):
            rill.main(self.root, self.ue)
        part.unlink()
        with self.assertRaisesRegex(RuntimeError, 'Cannot read'):
            rill.main(self.root, self.ue)
        self.assertFalse(self.staged.exists() or self.ue.tasks or self.ue.directories)

    def test_keep_changed_loose_image_even_if_pack_exists(self):
        self.archive()
        self.loose()
        first = self.root / 'visuals25' / '0.jpg'
        first.unlink()
        self.assertEqual(rill.preflight(self.root), self.payload)
        second = self.root / 'visuals25' / '1.jpg'
        custom = b'X' + self.payload[NAMES[1]][1:]
        second.write_bytes(custom)
        with self.assertRaisesRegex(RuntimeError, 'changed file'):
            rill.main(self.root, self.ue)
        self.assertEqual(second.read_bytes(), custom)
        self.assertFalse(first.exists() or self.staged.exists() or self.ue.tasks)

    def test_conflict_on_second_asset_prevents_both_imports(self):
        self.loose()
        path = PATHS[1]
        for other in (object(), Texture(path + '_renamed'), Texture(path)):
            with self.subTest(other=other):
                self.ue.assets[path] = other
                with self.assertRaises(RuntimeError):
                    rill.main(self.root, self.ue)
                self.assertIs(self.ue.assets[path], other)
        del self.ue.assets[path]
        hidden = self.project / 'Content' / 'Ebb' / 'Rill98' / 'Textures' / (NAMES[1] + '.uasset')
        hidden.parent.mkdir(parents=True)
        hidden.write_bytes(b'unregistered package')
        with self.assertRaisesRegex(RuntimeError, 'occupied'):
            rill.main(self.root, self.ue)
        self.assertEqual(hidden.read_bytes(), b'unregistered package')
        self.assertFalse(self.ue.tasks or self.staged.exists() or self.ue.directories)

    def test_conflict_in_staging_folder_is_preserved(self):
        self.loose()
        self.staged.mkdir(parents=True)
        changed = self.staged / (NAMES[1] + '.jpg')
        changed.write_bytes(b'local reimport source')
        with self.assertRaises(RuntimeError):
            rill.main(self.root, self.ue)
        self.assertEqual(changed.read_bytes(), b'local reimport source')
        self.assertEqual(list(self.staged.iterdir()), [changed])
        self.assertFalse(self.ue.tasks or self.ue.directories)

    def test_intervening_destination_change_is_preserved(self):
        self.loose()
        other = Texture(PATHS[1])

        def occupied(_):
            self.ue.assets[PATHS[1]] = other

        self.ue.import_hook = occupied
        with self.assertRaisesRegex(RuntimeError, 'occupied'):
            rill.main(self.root, self.ue)
        self.assertEqual(self.ue.saved, [(PATHS[0], False)])
        self.assertIs(self.ue.assets[PATHS[1]], other)
        self.assertFalse(other.tags)

    def test_changed_second_file_is_caught_before_its_task(self):
        self.loose()
        changed = self.staged / (NAMES[1] + '.jpg')

        def edit_next(_):
            changed.write_bytes(b'new work')

        self.ue.import_hook = edit_next
        with self.assertRaisesRegex(RuntimeError, 'size'):
            rill.main(self.root, self.ue)
        self.assertEqual(self.ue.saved, [(PATHS[0], False)])
        self.assertEqual(changed.read_bytes(), b'new work')
        self.assertEqual(len(self.ue.tasks), 1)

    def test_wrong_task_outputs_and_failed_save_are_not_adopted(self):
        self.loose()
        for result in ([], [object()], [Texture(PATHS[0] + '_1')], [Texture(p) for p in PATHS]):
            ue = Editor()
            ue.import_hook = lambda task: setattr(task, 'results', result)
            with self.assertRaises(RuntimeError):
                rill.main(self.root, ue)
            self.assertFalse(ue.saved)
        self.ue.save_ok = False
        with self.assertRaisesRegex(RuntimeError, 'Could not save'):
            rill.main(self.root, self.ue)
        self.assertFalse(self.ue.assets[PATHS[0]].tags.get(rill.STAMP))
        with self.assertRaisesRegex(RuntimeError, 'Preserving'):
            rill.main(self.root, self.ue)
        self.assertEqual(len(self.ue.tasks), 1)


if __name__ == '__main__':
    unittest.main()
