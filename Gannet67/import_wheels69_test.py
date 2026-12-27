"""Offline check of all fifteen actual FBXs and the Unreal 5.4 import path.

From a source checkout run
python -B Gannet67/import_wheels69_test.py --rig /tmp/Vale69/RunningGear --vale /tmp/Vale66/Vehicles
"""
from argparse import ArgumentParser
from copy import deepcopy
import json
from pathlib import Path
import sys
from types import SimpleNamespace as NS
import unittest
from unittest.mock import patch

import import_wheels69 as rig


parser = ArgumentParser(add_help=False)
parser.add_argument("--rig", type=Path, default=rig.HOME / "RunningGear")
parser.add_argument("--vale", type=Path, default=rig.HOME / "Vehicles")
opts, rest = parser.parse_known_args()
GEAR = rig.read_manifest(opts.rig)
ORIGINALS = rig.vale_importer().read_manifest(opts.vale)


class Property(NS):
    def set_editor_property(self, k, v):
        setattr(self, k, v)

    def get_editor_property(self, k):
        return getattr(self, k)

    def get_path_name(self):
        return self.path + "." + self.path.rsplit("/", 1)[1]


class Finish(Property):
    pass


class Mesh(Property):
    def __init__(self, name):
        part = GEAR[name]
        # Permute every material list and only expose the original imported
        # labels through one field, as can happen after a user-facing rename.
        slots = [Property(imported_material_slot_name=key.lower(), material_slot_name="Renamed")
                 for key in reversed(part["materials"])]
        lo, hi = [NS(**dict(zip("xyz", values))) for values in part["bounds_ue_cm"]]
        super().__init__(path=rig.DEST + "/" + name, static_materials=slots,
                         box=NS(min=lo, max=hi), materials={})

    def get_name(self):
        return self.path.rsplit("/", 1)[1]

    def get_bounding_box(self):
        return self.box

    def set_material(self, i, mat):
        self.materials[i] = mat

    def get_material(self, i):
        return self.materials[i]


class Editor:
    def __init__(self):
        self.assets = {}
        self.tasks, self.saves = [], []
        for name, info in ORIGINALS.items():
            trim = name.split("_")[-1]
            for slot in info["materials"]:
                key = f"/Game/Ebb/Vale66/Materials/{trim}/MI_{trim}_{slot[3:]}"
                self.assets[key] = Finish(path=key)
        self.api = NS(
            EditorAssetLibrary=NS(does_asset_exist=self.assets.__contains__, load_asset=self.assets.get,
                                  does_directory_exist=lambda path: False,
                                  make_directory=lambda path: path == "/Game/Ebb/Vale69",
                                  save_loaded_asset=self.save),
            AssetToolsHelpers=NS(get_asset_tools=lambda: self),
            FbxImportUI=lambda: Property(static_mesh_import_data=Property()),
            FBXImportType=NS(FBXIT_STATIC_MESH=1),
            FBXNormalImportMethod=NS(FBXNIM_IMPORT_NORMALS=2),
            VertexColorImportOption=NS(REPLACE=3), AssetImportTask=Property,
            Vector=lambda *a: a, Rotator=NS, MaterialInstanceConstant=Finish, StaticMesh=Mesh,
            log=lambda msg: None, log_warning=lambda msg: None)

    def save(self, mesh, only_if_dirty):
        self.saves.append(mesh.path)
        return True

    def import_asset_tasks(self, tasks):
        for task in tasks:
            self.tasks.append(task)
            mesh = Mesh(task.destination_name)
            if mesh.path in self.assets:
                raise AssertionError("Overwriting existing mesh")
            self.assets[mesh.path] = mesh
            task.get_objects = lambda m=mesh: [m]


class CheckImporter(unittest.TestCase):
    def test_rig_reassembles_to_original_envelope_and_triangle_counts(self):
        for name, full in ORIGINALS.items():
            parts = [GEAR[name + "_" + part] for part in ("Body", "FL", "FR", "RL", "RR")]
            self.assertEqual(full["triangles"], sum(p["triangles"] for p in parts))
            self.assertEqual(set(full["materials"]), {m for p in parts for m in p["materials"]})
            for i in range(3):
                low = min(p["bounds_ue_cm"][0][i] + p["offset_ue_cm"][i] for p in parts)
                high = max(p["bounds_ue_cm"][1][i] + p["offset_ue_cm"][i] for p in parts)
                self.assertAlmostEqual((high-low)*.01, full["dimensions_m"][i], delta=.001)
                if i == 2:
                    self.assertAlmostEqual(low, 0)
            for key, p in zip(("FL", "FR", "RL", "RR"), parts[1:]):
                x, y, z = p["offset_ue_cm"]
                self.assertEqual(x > 0, key[0] == "F")
                self.assertEqual(y < 0, key[1] == "L")
                self.assertEqual(z, 40.3)

    def test_full_import_named_materials_and_repeat(self):
        editor = Editor()
        old = dict(editor.assets)
        self.assertEqual(rig.main(opts.rig, editor.api), (list(rig.MODELS), []))
        self.assertEqual(len(editor.tasks), 15)
        self.assertEqual(len(editor.saves), 15)
        for task in editor.tasks:
            self.assertEqual(task.destination_path, "/Game/Ebb/Vale69")
            self.assertFalse(task.replace_existing or task.replace_existing_settings)
            self.assertFalse(task.options.import_materials or task.options.import_textures)
            data = task.options.static_mesh_import_data
            self.assertFalse(data.convert_scene or data.convert_scene_unit or data.auto_generate_collision)
            self.assertEqual(data.import_rotation.yaw, 180)
            self.assertEqual(data.vertex_color_import_option, 3)
            self.assertTrue(data.transform_vertex_to_absolute)
            part = GEAR[task.destination_name]
            mesh = task.get_objects()[0]
            for i, label in enumerate(reversed(part["materials"])):
                wanted = rig.material_path(part["trim"], label)
                self.assertIs(mesh.get_material(i), old[wanted])
        self.assertEqual(rig.main(opts.rig, editor.api), ([], list(rig.MODELS)))
        self.assertEqual(len(editor.tasks), 15)
        self.assertEqual(len(editor.saves), 15)
        self.assertTrue(all(editor.assets[k] is v for k, v in old.items()))

    def test_missing_or_foreign_material_stops_before_first_import(self):
        for replacement in (None, object(), Finish(path="/Game/Foreign/Other")):
            editor = Editor()
            key = "/Game/Ebb/Vale66/Materials/Meridian/MI_Meridian_Brushed_aluminium"
            self.assertIn(key, editor.assets)
            editor.assets[key] = replacement
            with self.assertRaisesRegex(RuntimeError, "Vale 66 material import"):
                rig.main(opts.rig, editor.api)
            self.assertFalse(editor.tasks or editor.saves)

    def test_conflict_preserved_and_missing_parts_recoverable(self):
        editor = Editor()
        key = "SM_Vale_Cinder_RR"
        path = rig.DEST + "/" + key
        marker = editor.assets[path] = object()
        created, skipped = rig.main(opts.rig, editor.api)
        self.assertEqual(len(created), 14)
        self.assertEqual(skipped, [key])
        self.assertIs(editor.assets[path], marker)

    def test_swapped_wheel_shifted_pivot_and_bad_file_rejected(self):
        name = "SM_Vale_Meridian_FL"
        for field, bad, message in (("offset_ue_cm", [163.787595, 83.598475, 40.3], "Hub"),
                                     ("sha256", "0" * 64, "Mismatched FBX"),
                                     ("materials", ["VA_Foo", "VA_Foo"], "Duplicate slot")):
            modified = deepcopy(GEAR)
            modified[name][field] = bad
            with patch.object(Path, "read_text", return_value=json.dumps(modified)), \
                    self.assertRaisesRegex(RuntimeError, message):
                rig.read_manifest(opts.rig)
        mesh = Mesh(name)
        mesh.box.min.y, mesh.box.max.y = -mesh.box.max.y, -mesh.box.min.y
        with self.assertRaisesRegex(RuntimeError, "orientation"):
            rig.check_origin(mesh, GEAR[name])
        mesh = Mesh(name)
        mesh.box.min.x += 1
        mesh.box.max.x += 1
        with self.assertRaisesRegex(RuntimeError, "pivot"):
            rig.check_origin(mesh, GEAR[name])


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]] + rest)
