"""Exercise real export preflight and both material networks outside Unreal."""
from pathlib import Path
from types import SimpleNamespace
import sys
import unittest
from unittest.mock import patch

import import_cinema77 as entry


ROOT = entry.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    ROOT = Path(sys.argv.pop(1)).resolve()


class TestCinema(unittest.TestCase):
    def test_exports(self):
        data = entry.preflight(ROOT)
        self.assertEqual(set(data), {entry.ROAD, entry.HALL, entry.MILES})
        hall = data[entry.HALL]
        self.assertEqual(len(hall['map_sha256']), 15)
        self.assertEqual(hall['pivots_cm']['ticket'], [-45.7,-433.6,100.8])
        self.assertEqual(hall['pivots_cm']['seat'], [666,-526.4,47.1])

    def test_incomplete_install_fails_before_editor_access(self):
        with patch.object(entry, 'digest', return_value='no-verified-file'):
            with self.assertRaises((RuntimeError, ValueError, AssertionError)):
                entry.main(ROOT, object())

    def test_cannot_confuse_west_pier_with_cinema(self):
        room = entry.load('import_road69')
        road = room.read_manifest(ROOT / entry.LAYOUT[entry.ROAD][0])
        road.pop('cinema_ue_cm')
        with patch.object(room, 'read_manifest', return_value=road), patch.object(entry,'load',return_value=room):
            with self.assertRaises((RuntimeError, ValueError, AssertionError)):
                entry.preflight(ROOT, self.api)

    @classmethod
    def setUpClass(cls):
        cls.api = entry.adapter()

    def test_material_parameters(self):
        class Node:
            def set_editor_property(self, name, value):
                setattr(self, name, value)

        class Material(Node):
            def get_path_name(self):
                return self.path + '.' + self.path.split('/')[-1]

        def allocate(name, folder, *args):
            mat = Material()
            mat.path = folder + '/' + name
            return mat

        for slot in (entry.NOTICE, entry.SCREEN):
            links, nodes = [], []

            def node(*args):
                nodes.append(Node())
                return nodes[-1]

            graph = SimpleNamespace(create_material_expression=node,
                connect_material_expressions=lambda a, out, b, pin: links.append(pin) is None,
                connect_material_property=lambda a, out, pin: out == '' and pin == 'emit',
                recompile_material=lambda obj: None)
            ue = SimpleNamespace(Material=Material, MaterialFactoryNew=Node, MaterialEditingLibrary=graph,
                MaterialShadingModel=SimpleNamespace(MSM_UNLIT=1), MaterialProperty=SimpleNamespace(MP_EMISSIVE_COLOR='emit'),
                MaterialSamplerType=SimpleNamespace(SAMPLERTYPE_COLOR=1),
                EditorAssetLibrary=SimpleNamespace(does_asset_exist=lambda path: False))
            for name in ('TextureSampleParameter2D','TextureCoordinate','ScalarParameter','Multiply','Add','AppendVector'):
                setattr(ue, 'MaterialExpression'+name, Node)
            entry.plate(self.api, ue, SimpleNamespace(create_asset=allocate), slot, object())
            actual = {n.parameter_name for n in nodes if hasattr(n,'parameter_name')}
            expect = {'Panel'}
            if slot == entry.SCREEN:
                expect.update(['UOffset','VOffset','UScale','VScale'])
                self.assertEqual(links.count('UVs'), 1)
            self.assertEqual(actual, expect)


if __name__ == '__main__':
    unittest.main()
