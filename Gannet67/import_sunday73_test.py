"""python -B import_sunday73_test.py [Gannet67] on the complete V73 kit."""
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

import import_beacon72_test as prior
import import_steps70_test as fixture
import import_sunday73 as entry

root = entry.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    root = Path(sys.argv.pop(1)).resolve()


class Editor(prior.Editor):
    def exists(self, path):
        if path.startswith(entry.DEST + '/'):
            return path in self.assets
        return super().exists(path)


class SundayTests(unittest.TestCase):
    def test_real_nell_and_editable_shapes(self):
        info = entry.preflight(root)
        folder = root / 'Nell'
        self.assertGreater((folder / (entry.NELL + '.blend')).stat().st_size, 20000)
        doc = fixture.gltf(folder, entry.NELL)
        mesh = fixture.Mesh(entry.ASSET, doc)
        self.assertEqual(set(entry.load_adapter().match_slots(mesh, info)), set(info['materials']))
        shapes = {k for m in doc['meshes'] for k in m.get('extras', {}).get('targetNames', [])}
        self.assertEqual(shapes, {'Vowel', 'Blink', 'Grief', 'Offer'})
        count = sum(doc['accessors'][p['indices']]['count'] for m in doc['meshes'] for p in m['primitives'])
        self.assertEqual(count, 3 * info['triangles'])

    def test_upgrade_existing_beacon_then_repeat(self):
        editor = Editor()
        entry.beacon_importer().main(root, editor.ue)
        keep = dict(editor.assets)
        editor.saved.clear()
        new, old = entry.main(root, editor.ue)
        self.assertEqual((new, len(old)), ([entry.NELL], 32))
        self.assertTrue(all(path.startswith(entry.DEST + '/') for path in editor.saved))
        self.assertTrue(all(editor.assets[path] is obj for path, obj in keep.items()))
        mesh = editor.assets[entry.ASSET]
        for i, slot in enumerate(mesh.static_materials):
            self.assertEqual(mesh.graphs[i].get_name().lower(), 'm_' + slot.material_slot_name)
        for mat in entry.preflight(root)['materials'].values():
            if mat['texture']:
                tex = editor.assets[entry.DEST + '/Textures/' + Path(mat['texture']).stem]
                self.assertEqual(tex.address_y, tex.address_x)
                self.assertEqual(tex.address_x, 'wrap' if mat['repeat'] else 'clamp')
        editor.saved.clear()
        new, old = entry.main(root, editor.ue)
        self.assertEqual((new, len(old)), ([], 33))
        self.assertFalse(editor.saved)
        editor.ue.EditorAssetLibrary.delete_asset.assert_not_called()

    def test_first_run_and_partial_collisions(self):
        editor = Editor()
        new, old = entry.main(root, editor.ue)
        self.assertEqual(new, ['SM_Bell_Road', *prior.entry.MODELS, entry.NELL])
        self.assertEqual(len(old), 26)
        for path in (entry.ASSET, entry.DEST + '/Textures/T_Nell_01',
                     entry.DEST + '/Materials/M_NA_Portrait_01'):
            editor = Editor()
            old = fixture.Obj(path=path)
            editor.assets[path] = old
            with self.assertRaises(RuntimeError):
                entry.main(root, editor.ue)
            self.assertEqual(editor.assets, {path: old})
            self.assertFalse(editor.saved)

    def test_bad_placement_and_texture_flags_stop_before_any_import(self):
        for key, value in (('forward_ue', [0,-1,0]), ('eye_height_m', .37), ('repeat', False)):
            editor = Editor()
            api = entry.load_adapter()
            info = entry.preflight(root, api)
            if key == 'repeat':
                info['materials']['NA_Poplin_06'][key] = value
            else:
                info[key] = value
            with patch.object(entry, 'load_adapter', return_value=api), patch.object(
                    api, 'read_manifest', return_value=info):
                with self.assertRaises(RuntimeError):
                    entry.main(root, editor.ue)
            self.assertFalse(editor.saved or editor.assets)


if __name__ == '__main__':
    unittest.main()
