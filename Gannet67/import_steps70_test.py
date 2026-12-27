"""Run python -B import_steps70_test.py [Steps70 directory] against real export files."""
import json
from pathlib import Path
import struct
import sys
from types import SimpleNamespace as NS
import unittest
from unittest.mock import Mock, patch

import import_steps70 as steps

root = steps.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    root = Path(sys.argv.pop(1)).resolve()


def gltf(folder, name):
    with (folder / (name + '.glb')).open('rb') as stream:
        magic, version, total, size, tag = struct.unpack('<4sIII4s', stream.read(20))
        assert (magic, version, tag) == (b'glTF', 2, b'JSON')
        doc = json.loads(stream.read(size))
        assert total == stream.seek(0, 2)
        return doc


class Obj(NS):
    def set_editor_property(self, key, value):
        setattr(self, key, value)

    def get_editor_property(self, key):
        return getattr(self, key)

    def get_name(self):
        return self.path.rsplit('/', 1)[1]

    def get_path_name(self):
        return self.path + '.' + self.get_name()

    def get_objects(self):
        return [self.output]


class Mesh(Obj):
    def __init__(self, path, doc):
        # Importers may rearrange or lowercase FBX slots. Compute extents
        # independently from the GLB accessor bounds, in Unreal centimetres.
        slots = [Obj(imported_material_slot_name='None', material_slot_name=m['name'].lower())
                 for m in reversed(doc['materials'])]
        positions = [doc['accessors'][p['attributes']['POSITION']] for m in doc['meshes']
                     for p in m['primitives']]

        def point(edge, op):
            x, y, z = [100*op(p[edge][i] for p in positions) for i in range(3)]
            return NS(x=x, y=z, z=y)
        super().__init__(path=path, static_materials=slots, graphs={},
                         bounds=NS(min=point('min', min), max=point('max', max)))

    def get_bounding_box(self):
        return self.bounds

    def set_material(self, i, graph):
        self.graphs[i] = graph

    def get_material(self, i):
        return self.graphs[i]


class Editor:
    """Use the real slot matcher, material builder and asset install order."""
    def __init__(self):
        ue = self.ue = Mock()
        self.assets, self.saved = {}, []
        ue.EditorAssetLibrary.does_asset_exist.side_effect = self.assets.__contains__
        ue.EditorAssetLibrary.save_loaded_asset.side_effect = lambda o, dirty: self.saved.append(o.path) or True
        ue.AssetImportTask = Obj
        ue.StaticMesh, ue.Texture2D, ue.Material = Mesh, Obj, Obj
        ue.FbxImportUI.side_effect = lambda: Obj(static_mesh_import_data=Obj())
        ue.AssetToolsHelpers.get_asset_tools.return_value = self
        ue.MaterialEditingLibrary.create_material_expression.side_effect = lambda *args: Obj()
        ue.TextureAddress = NS(TA_WRAP='wrap', TA_CLAMP='clamp')

    def import_asset_tasks(self, jobs):
        for job in jobs:
            name = job.destination_name
            path = job.destination_path + '/' + name
            assert path not in self.assets and not job.replace_existing
            if name in steps.MODELS:
                assert job.options.static_mesh_import_data.import_uniform_scale == 1
                job.output = Mesh(path, gltf(Path(job.filename).parent, name))
            else:
                job.output = Obj(path=path)
            self.assets[path] = job.output

    def create_asset(self, name, folder, cls, factory):
        path = folder + '/' + name
        assert path not in self.assets
        self.assets[path] = cls(path=path)
        return self.assets[path]


class TestSteps(unittest.TestCase):
    def test_real_assets(self):
        for name, info in steps.preflight(root).items():
            folder = root / steps.LAYOUT[name][0]
            self.assertGreater((folder / (name + '.blend')).stat().st_size, 20000)
            doc = gltf(folder, name)
            self.assertTrue(all(set(n) <= {'mesh', 'name'} for n in doc['nodes']))
            self.assertEqual({m['name'] for m in doc['materials']}, set(info['materials']))
            self.assertTrue(all('bufferView' in im for im in doc['images']))
            for mat in doc['materials']:
                spec = info['materials'][mat['name']]
                self.assertNotIn('normalTexture', mat)
                surface = mat['pbrMetallicRoughness']
                self.assertAlmostEqual(surface.get('metallicFactor', 1), spec['metal'], places=5)
                self.assertAlmostEqual(surface.get('roughnessFactor', 1), spec['rough'], places=5)
                self.assertAlmostEqual(surface.get('baseColorFactor', [1]*4)[3], spec['opacity'], places=5)
                if spec['texture']:
                    image = doc['textures'][surface['baseColorTexture']['index']]
                    sampler = doc['samplers'][image['sampler']]
                    for key in ['wrapS', 'wrapT']:
                        self.assertEqual(sampler.get(key, 10497), 10497 if spec['repeat'] else 33071)
            count = 0
            for mesh in doc['meshes']:
                for part in mesh['primitives']:
                    self.assertTrue({'POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0'} <= set(part['attributes']))
                    count += doc['accessors'][part['indices']]['count']
            self.assertEqual(count, 3*info['triangles'])

    def test_bind_slots_and_preserve_assets(self):
        editor = Editor()
        self.assertEqual(steps.main(root, editor.ue), (list(steps.MODELS), []))
        self.assertEqual(sorted(editor.saved), sorted(editor.assets))
        for name, info in steps.preflight(root).items():
            mesh = editor.assets[steps.DEST + '/' + name]
            for i, slot in enumerate(mesh.static_materials):
                graph = mesh.graphs[i]
                self.assertEqual(graph.get_name().lower(), 'm_' + slot.material_slot_name)
            for spec in info['materials'].values():
                if spec['texture']:
                    image = editor.assets[steps.DEST + '/Textures/' + Path(spec['texture']).stem]
                    self.assertTrue(image.srgb)
                    self.assertEqual(image.address_x, image.address_y)
                    self.assertEqual(image.address_x, 'wrap' if spec['repeat'] else 'clamp')
        editor.saved.clear()
        self.assertEqual(steps.main(root, editor.ue), ([], list(steps.MODELS)))
        self.assertFalse(editor.saved)

    def test_bad_manifest_cancels_before_creating_assets(self):
        for name, field, wrong in ((steps.REPAIR, 'solids_cm', []), (steps.GRACE, 'eye_height_m', 0),
                                   (steps.ANNA, 'forward_ue', [1, 0, 0])):
            editor = Editor()
            api = steps.load_adapter()
            read = api.read_manifest

            def corrupt(folder, model):
                data = read(folder, model)
                if name == model:
                    data[field] = wrong
                return data
            with patch.object(steps, 'load_adapter', return_value=api), patch.object(api, 'read_manifest', corrupt):
                with self.assertRaises(RuntimeError):
                    steps.main(root, editor.ue)
            self.assertFalse(editor.assets or editor.saved)

    def test_existing_map_skips_just_its_owner(self):
        editor = Editor()
        path = steps.DEST + '/Textures/T_Grace_01'
        editor.assets[path] = 'preserve'
        self.assertEqual(steps.main(root, editor.ue), ([steps.REPAIR, steps.ANNA], [steps.GRACE]))
        self.assertEqual(editor.assets[path], 'preserve')
        self.assertNotIn(path, editor.saved)


if __name__ == '__main__':
    unittest.main()
