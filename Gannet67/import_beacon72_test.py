"""python -B import_beacon72_test.py [Gannet67] on a complete extracted kit.

Run all importers against real source files and a mock Content Browser that
already contains the older assets except the road. No editor writes.
"""
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import wave

import import_beacon72 as entry
import import_steps70_test as fixture
import import_tenant70 as tenant

root = entry.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    root = Path(sys.argv.pop(1)).resolve()


class Wave(fixture.Obj):
    pass


class Editor(fixture.Editor):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.ue.SoundWave = Wave
        lib = self.ue.EditorAssetLibrary
        lib.load_asset.side_effect = self.load
        lib.does_asset_exist.side_effect = self.exists
        lib.get_metadata_tag.side_effect = lambda mesh,k: self.tags.get((mesh.path,k), '')
        lib.set_metadata_tag.side_effect = lambda mesh,k,v: self.tags.update({(mesh.path,k):v})

    def exists(self, path):
        fresh = (path == tenant.ROAD or path.startswith(entry.DEST + '/') or
                 '/M_BR_' in path or '/T_Bell_' in path)
        return path in self.assets or not fresh

    def load(self, path):
        if path.startswith('/Game/Ebb/Steps70/SC_'):
            return Wave(path=path)
        return self.assets.get(path)

    def import_asset_tasks(self, jobs):
        for job in jobs:
            name = job.destination_name
            path = job.destination_path + '/' + name
            assert not self.exists(path) and not job.replace_existing
            if name.startswith('SM_'):
                opts = job.options.static_mesh_import_data
                assert opts.import_uniform_scale == 1 and not opts.auto_generate_collision
                job.output = fixture.Mesh(path, fixture.gltf(Path(job.filename).parent, name))
            else:
                kind = Wave if name.startswith('SC_') else fixture.Obj
                job.output = kind(path=path)
            self.assets[path] = job.output


class BeaconTests(unittest.TestCase):
    def test_models_clips_and_placements(self):
        api = entry.load_adapter()
        specs = entry.preflight(root, api)
        self.assertEqual(tuple(specs), entry.MODELS)
        self.assertEqual(len(entry.transmissions(root)), 7)
        for name, spec in specs.items():
            doc = fixture.gltf(entry.source(root,name),name)
            mesh = fixture.Mesh(entry.DEST + '/' + name,doc)
            self.assertEqual(set(api.match_slots(mesh,spec)),set(spec['materials']))
            indices = sum(doc['accessors'][p['indices']]['count']
                          for m in doc['meshes'] for p in m['primitives'])
            self.assertEqual(indices, 3*spec['triangles'])

    def test_install_then_repeat(self):
        editor = Editor()
        ue = editor.ue
        added, kept = entry.main(root,ue)
        self.assertEqual(added, ['SM_Bell_Road', *entry.MODELS])
        self.assertEqual(len(kept), 26)
        self.assertEqual(sorted(editor.assets), sorted(set(editor.saved)))
        for tag in (tenant.TAG, entry.TAG):
            self.assertEqual(editor.tags[tenant.ROAD,tag], 'open')
        for stem in entry.CLIPS:
            self.assertIsInstance(editor.assets[entry.DEST + '/' + stem], Wave)
        for model, spec in entry.preflight(root).items():
            mesh = editor.assets[entry.DEST + '/' + model]
            for i,slot in enumerate(mesh.static_materials):
                self.assertEqual(mesh.graphs[i].get_name().lower(), 'm_' + slot.material_slot_name)
            for m in spec['materials'].values():
                if m['texture']:
                    texture = editor.assets[entry.DEST + '/Textures/' + Path(m['texture']).stem]
                    self.assertEqual(texture.address_y,texture.address_x)
                    self.assertEqual(texture.address_x,'wrap' if m['repeat'] else 'clamp')
        # Bridge RGB already includes paint. Check the real graph calls
        # instead of only inspecting the metadata on the input materials.
        nodes = ue.MaterialEditingLibrary.create_material_expression.call_args_list
        for model,prefix in ((entry.SPAN,'M_TS_'), (entry.MARNIE,'M_MC_')):
            vertex = [c for c in nodes if c.args[0].get_name().startswith(prefix)
                      and c.args[1] == ue.MaterialExpressionVertexColor]
            self.assertEqual(len(vertex), 0 if model == entry.SPAN else 9)
        editor.saved.clear()
        added,kept = entry.main(root,ue)
        self.assertEqual((added,len(kept)), ([],32))
        self.assertFalse(editor.saved)
        ue.EditorAssetLibrary.delete_asset.assert_not_called()

    def test_stale_street_stops_before_import(self):
        editor = Editor()
        mesh = fixture.Mesh(tenant.ROAD,fixture.gltf(root/'Boulevard','SM_Bell_Road'))
        editor.assets[tenant.ROAD] = mesh
        for tag in (tenant.TAG,entry.TAG):
            editor.tags = {(tenant.ROAD,tag):'open'}
            with self.assertRaisesRegex(RuntimeError,'Old or unknown street'):
                entry.main(root,editor.ue)
            self.assertFalse(editor.saved)
        self.assertEqual(editor.assets, {tenant.ROAD:mesh})

    def test_missing_tower_flag_and_unsafe_map(self):
        road = entry.load('import_road69')
        street = road.read_manifest(root/'Boulevard')
        street.pop('open_towers')
        api = entry.load_adapter()
        with patch.object(entry,'load',return_value=road), patch.object(road,'read_manifest',return_value=street):
            with self.assertRaisesRegex(RuntimeError,'V72 street'):
                entry.preflight(root,api)
        folder = entry.source(root,entry.SPAN)
        book = entry.json.loads((folder/'manifest.json').read_text())
        book[entry.SPAN]['materials']['TS_Span_12']['texture'] = '../T_Tide_Span.png'
        with patch.object(entry.json,'loads',return_value=book):
            with self.assertRaisesRegex(RuntimeError,'East Span finish'):
                entry.read_span(folder,api)

    def test_bad_audio_and_shifted_gate(self):
        with tempfile.TemporaryDirectory() as temp:
            folder = Path(temp)/'Transmission'
            folder.mkdir()
            with wave.open(str(folder/'SC_Both.wav'),'wb') as f:
                f.setparams((1,2,32000,0,'NONE','not compressed'))
                f.writeframes(bytes(32000))
            with self.assertRaisesRegex(ValueError,'duration'):
                entry.transmissions(Path(temp))
        api = entry.load_adapter()
        read = api.read_manifest

        def altered(folder,name,**kwargs):
            data = read(folder,name,**kwargs)
            if name == entry.GATE:
                data['slide_cm'] = 200
            return data
        with patch.object(api,'read_manifest',side_effect=altered):
            with self.assertRaisesRegex(RuntimeError,'door width'):
                entry.preflight(root,api)


if __name__ == '__main__':
    unittest.main()
