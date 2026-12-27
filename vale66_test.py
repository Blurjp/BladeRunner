"""Exercise the UE adapter with the actual vehicle manifest and a fake content browser."""
import json
from pathlib import Path
import sys
from types import SimpleNamespace as NS
import unittest

import import_vale66 as src

ROOT = Path(sys.argv.pop(1)) if len(sys.argv) > 1 else Path("Vale66/Vehicles")
BOOK = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))


class Property(NS):
    def set_editor_property(self, k, v):
        setattr(self, k, v)

    def get_editor_property(self, k):
        return getattr(self, k)

    def get_path_name(self):
        return self.path + "." + self.path.rsplit("/", 1)[1]


class Mesh(Property):
    def __init__(self, name):
        info = BOOK[name]
        # The importer must use slot labels rather than assuming the order in the manifest.
        slots = [Property(imported_material_slot_name=label if i % 2 else "None",
                          material_slot_name=label.lower() if not i % 2 else "None")
                 for i, label in enumerate(reversed(info["materials"]))]
        super().__init__(path=src.DEST + "/" + name, name=name, static_materials=slots, materials={})
        self.box = NS(min=NS(x=0, y=0, z=0), max=NS(**dict(zip("xyz", [100*x for x in info["dimensions_m"]]))))

    def get_name(self):
        return self.name

    def get_bounding_box(self):
        return self.box

    def set_material(self, i, material):
        self.materials[i] = material

    def get_material(self, i):
        return self.materials[i]


class Task(Property):
    def get_objects(self):
        return self.results


class Session:
    def __init__(self):
        self.assets = {}
        self.events = []
        self.tasks = []
        self.connections = []
        self.api = NS(
            EditorAssetLibrary=NS(
                does_asset_exist=lambda path: path in self.assets,
                does_directory_exist=lambda path: True, make_directory=lambda path: True,
                save_loaded_asset=lambda a, dirty: self.events.append(("save", a.path)) or True),
            MaterialEditingLibrary=NS(
                create_material_expression=lambda *args: Property(kind=args[1]),
                connect_material_expressions=lambda *args: True,
                connect_material_property=lambda expr, pin, prop: self.connections.append((expr.kind, prop)) or True,
                recompile_material=lambda obj: None,
                set_material_instance_parent=lambda x, p: setattr(x, "parent", p),
                set_material_instance_scalar_parameter_value=lambda x, k, v: setattr(x, k, v) or True,
                update_material_instance=lambda x: None),
            AssetToolsHelpers=NS(get_asset_tools=lambda: self),
            FbxImportUI=lambda: Property(static_mesh_import_data=Property()),
            FBXImportType=NS(FBXIT_STATIC_MESH=1), FBXNormalImportMethod=NS(FBXNIM_IMPORT_NORMALS=1),
            VertexColorImportOption=NS(REPLACE="source"), Rotator=NS, Vector=lambda *x: x,
            AssetImportTask=Task, StaticMesh=Mesh, Material=Property, MaterialFactoryNew=Property,
            MaterialInstanceConstant=Property, MaterialInstanceConstantFactoryNew=Property,
            MaterialShadingModel=NS(MSM_CLEAR_COAT="coat", MSM_DEFAULT_LIT="lit"),
            MaterialExpressionVertexColor="paint", MaterialExpressionScalarParameter="scalar",
            MaterialExpressionMultiply="product",
            MaterialProperty=NS(MP_BASE_COLOR="base", MP_METALLIC="metal", MP_ROUGHNESS="rough",
                                MP_EMISSIVE_COLOR="glow"),
            log=lambda s: None, log_warning=lambda s: None)

    def import_asset_tasks(self, tasks):
        for task in tasks:
            self.tasks.append(task)
            mesh = Mesh(task.destination_name)
            assert mesh.path not in self.assets
            self.assets[mesh.path] = mesh
            self.events.append(("import", mesh.path))
            task.results = [mesh]

    def create_asset(self, name, folder, cls, factory):
        path = folder + "/" + name
        assert path not in self.assets
        item = cls(path=path)
        self.assets[path] = item
        self.events.append(("create", path))
        return item


class Verify(unittest.TestCase):
    def test_actual_set_and_repeat_run(self):
        session = Session()
        self.assertEqual(src.main(ROOT, session.api), (list(src.MODELS), []))
        self.assertEqual(len(session.assets), 46)
        self.assertEqual(len(session.tasks), 3)
        self.assertEqual(session.connections.count(("paint", "base")), 6)
        self.assertEqual(session.connections.count(("product", "glow")), 6)
        for task in session.tasks:
            self.assertEqual(task.destination_path, src.DEST)
            self.assertFalse(task.replace_existing or task.replace_existing_settings or task.save)
            self.assertFalse(task.options.import_materials or task.options.import_textures)
            self.assertEqual(task.options.static_mesh_import_data.vertex_color_import_option, "source")
            self.assertTrue(task.options.static_mesh_import_data.transform_vertex_to_absolute)
            model = task.destination_name
            mesh = session.assets[src.DEST + "/" + model]
            for i, (key, spec) in enumerate(reversed(list(BOOK[model]["materials"].items()))):
                instance = mesh.materials[i]
                self.assertTrue(instance.path.endswith("_" + key[3:]))
                self.assertEqual(instance.Metallic, spec["metal"])
                self.assertEqual(instance.Roughness, spec["rough"])
                self.assertEqual(instance.LampPower, 2.2 if spec["light"] else 0.0)
                self.assertEqual(instance.parent.shading_model, "coat" if spec["clear"] else "lit")
        self.assertTrue(all(path.startswith(src.DEST + "/") for path in session.assets))
        session.events.clear()
        self.assertEqual(src.main(ROOT, session.api), ([], list(src.MODELS)))
        self.assertEqual(session.events, [])

    def test_foreign_asset_collision_skips_only_its_trim(self):
        for path in ("SM_Vale_Cinder", "Materials/Cinder/M_Vale66_Cinder_Coat",
                     "Materials/Cinder/MI_Cinder_High_stop"):
            session = Session()
            key = src.DEST + "/" + path
            protected = session.assets[key] = object()
            created, skipped = src.main(ROOT, session.api)
            self.assertEqual(len(created), 2)
            self.assertEqual(skipped, ["SM_Vale_Cinder"])
            self.assertIs(session.assets[key], protected)
            self.assertFalse(any("Cinder" in path for _, path in session.events))

    def test_reject_wrong_units_missing_or_repeated_slots(self):
        name = src.MODELS[0]
        mesh = Mesh(name)
        mesh.box.max.z /= 100
        with self.assertRaisesRegex(RuntimeError, "dimension"):
            src.match_slots(mesh, BOOK[name])
        mesh = Mesh(name)
        mesh.static_materials[0] = mesh.static_materials[1]
        with self.assertRaisesRegex(RuntimeError, "repeated slot"):
            src.match_slots(mesh, BOOK[name])
        mesh.static_materials.pop()
        with self.assertRaisesRegex(RuntimeError, "Slot count"):
            src.match_slots(mesh, BOOK[name])
        self.assertFalse(mesh.materials)


if __name__ == "__main__":
    unittest.main()
