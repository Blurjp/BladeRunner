"""python -B import_works75_test.py [Gannet67] on a complete extracted kit."""
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

import import_steps70_test as fixture
import import_sunday73_test as prior
import import_tenant70 as tenant
import import_works75 as entry

root = entry.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    root = Path(sys.argv.pop(1)).resolve()


class Editor(prior.Editor):
    def exists(self, path):
        if path.startswith(entry.DEST + '/'):
            return path in self.assets
        return super().exists(path)


class WorksTests(unittest.TestCase):
    def test_files_placements_and_materials(self):
        api = entry.load_adapter()
        specs = entry.preflight(root, api)
        for name, info in specs.items():
            folder = root / entry.LAYOUT[name][0]
            self.assertGreater((folder / (name + '.blend')).stat().st_size, 20000)
            doc = fixture.gltf(folder, name)
            mesh = fixture.Mesh(entry.DEST + '/' + name, doc)
            self.assertEqual(set(api.match_slots(mesh, info)), set(info['materials']))
            count = sum(doc['accessors'][p['indices']]['count']
                        for m in doc['meshes'] for p in m['primitives'])
            self.assertEqual(count, 3 * info['triangles'])
            if name == entry.ALMA:
                keys = {k for m in doc['meshes'] for k in m.get('extras', {}).get('targetNames', [])}
                self.assertEqual(keys, {'Vowel','Blink','Concern','Gauge','Brace','Acknowledge'})
        gate = specs[entry.GATE]
        half = gate['dimensions_m'][0] * 50
        self.assertLess(abs(half-gate['center_cm']), .06)
        self.assertGreaterEqual(gate['center_cm']+gate['slide_cm']-half,
                                specs[entry.DEPOT]['opening_cm'][0]/2)
        self.assertNotEqual((root / 'Boulevard' / (entry.ROAD + '.fbx')).read_bytes(),
                            (root / entry.LAYOUT[entry.ROAD][0] / (entry.ROAD + '.fbx')).read_bytes())

    def test_upgrade_preserves_old_road_and_each_binding(self):
        editor = Editor()
        entry.load('import_sunday73').main(root, editor.ue)
        keep = dict(editor.assets)
        editor.saved.clear()
        new, old = entry.main(root, editor.ue)
        self.assertEqual((new, len(old)), (['Works75/' + entry.ROAD, *entry.MODELS[1:]], 33))
        self.assertTrue(all(path.startswith(entry.DEST + '/') for path in editor.saved))
        self.assertTrue(all(editor.assets[path] is obj for path, obj in keep.items()))
        road = editor.assets[entry.DEST + '/' + entry.ROAD]
        self.assertIsNot(road, editor.assets[tenant.ROAD])
        self.assertEqual(editor.tags[road.path, entry.TAG], 'open')
        for name, info in entry.preflight(root).items():
            mesh = editor.assets[entry.DEST + '/' + name]
            for i, slot in enumerate(mesh.static_materials):
                self.assertEqual(mesh.graphs[i].get_name().lower(), 'm_' + slot.material_slot_name)
            for mat in info['materials'].values():
                if mat['texture']:
                    tex = editor.assets[entry.DEST + '/Textures/' + Path(mat['texture']).stem]
                    self.assertEqual(tex.address_y, tex.address_x)
                    self.assertEqual(tex.address_x, 'wrap' if mat.get('repeat') else 'clamp')
        editor.saved.clear()
        new, old = entry.main(root, editor.ue)
        self.assertEqual((new, len(old)), ([], 37))
        self.assertFalse(editor.saved)
        editor.ue.EditorAssetLibrary.delete_asset.assert_not_called()
        editor.tags[road.path, entry.TAG] = ''
        with self.assertRaises(RuntimeError):
            entry.main(root, editor.ue)
        self.assertFalse(editor.saved)

    def test_clean_chain_and_conflicts_before_first_write(self):
        editor = Editor()
        new, old = entry.main(root, editor.ue)
        self.assertEqual((len(new),len(old)), (11,26))
        for leaf in (entry.GATE, 'Materials/M_WG_Pilot', 'Textures/T_Alma_02', 'Textures/T_Bell_01'):
            editor = Editor()
            path = entry.DEST + '/' + leaf
            old = fixture.Obj(path=path)
            editor.assets[path] = old
            with self.assertRaises(RuntimeError):
                entry.main(root, editor.ue)
            self.assertEqual(editor.assets, {path: old})
            self.assertFalse(editor.saved)

    def test_shifted_assets_and_stale_fbx(self):
        for model, key, value in ((entry.ALMA,'forward_ue',[0,-1,0]), (entry.DEPOT,'solids_cm',[]),
                                  (entry.GATE,'slide_cm',36), (entry.ROAD,'fbx_sha256','old')):
            api = entry.load_adapter()
            specs = entry.preflight(root, api)
            specs[model][key] = value
            reader = entry.load('import_road69')
            with patch.object(entry,'load',return_value=reader), patch.object(
                    reader,'read_manifest',return_value=specs[entry.ROAD]), patch.object(
                    api,'read_manifest',side_effect=lambda folder,name:specs[name]):
                with self.assertRaises(RuntimeError):
                    entry.preflight(root,api)


if __name__ == '__main__':
    unittest.main()
