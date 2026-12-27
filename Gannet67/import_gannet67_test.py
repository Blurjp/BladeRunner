"""python -B import_gannet67_test.py [path/to/Stage] exercises real files with a fake editor."""
import json
from pathlib import Path
import sys
from types import SimpleNamespace as NS
import unittest
from unittest.mock import patch

import import_gannet67 as src

STAGE = Path(__file__).resolve().parent / "Stage"
if __name__ == "__main__" and len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
    STAGE = Path(sys.argv.pop(1)).resolve()
INEZ = STAGE.parent / "Inez"
MODELS = {src.STAGE: STAGE}
if INEZ.is_dir():
    MODELS[src.INEZ] = INEZ
BOOK = {name: json.loads((folder / "manifest.json").read_text(encoding="utf-8"))[name]
        for name, folder in MODELS.items()}


class Props(NS):
    def set_editor_property(self, key, value):
        setattr(self, key, value)

    def get_editor_property(self, key):
        return getattr(self, key)

    def get_name(self):
        return self.path.rsplit("/", 1)[1]

    def get_path_name(self):
        return self.path + "." + self.get_name()


class Mesh(Props):
    def __init__(self, name):
        info = BOOK[name]
        slots = [Props(imported_material_slot_name=label if i % 2 else "None",
                       material_slot_name=label.lower() if i % 2 == 0 else "None")
                 for i, label in enumerate(reversed(info["materials"]))]
        super().__init__(path=src.DEST + "/" + name, static_materials=slots, materials={})
        # The asymmetric pavement and the small forward shift of the head
        # distinguish the expected handedness from the Blender coordinates.
        if name == src.STAGE:
            self.box = NS(min=NS(x=-500, y=-350, z=-17.5), max=NS(x=500, y=600, z=893.5))
        else:
            self.box = NS(min=NS(x=-32.52, y=-16.964, z=0), max=NS(x=32.822, y=21.881, z=171.695))

    def get_bounding_box(self):
        return self.box

    def set_material(self, i, graph):
        self.materials[i] = graph

    def get_material(self, i):
        return self.materials[i]


class Texture(Props):
    pass


class Material(Props):
    pass


class Task(Props):
    def get_objects(self):
        return self.results


class Editor:
    def __init__(self):
        self.assets, self.tasks, self.saved = {}, [], []
        self.dirs, self.logs, self.warnings, self.errors = set(), [], [], []
        self.api = NS(
            EditorAssetLibrary=NS(
                does_asset_exist=lambda p: p in self.assets,
                does_directory_exist=lambda p: p in self.dirs,
                make_directory=lambda p: self.dirs.add(p) or True,
                save_loaded_asset=lambda item, dirty: self.saved.append(item.path) or True),
            AssetToolsHelpers=NS(get_asset_tools=lambda: self),
            MaterialEditingLibrary=NS(
                create_material_expression=lambda mat, kind, x, y: Props(mat=mat, kind=kind, inputs={}),
                connect_material_expressions=self.connect,
                connect_material_property=self.link,
                recompile_material=lambda mat: setattr(mat, "compiled", True)),
            AssetImportTask=Task, StaticMesh=Mesh, Texture2D=Texture, Material=Material,
            MaterialFactoryNew=Props, FbxImportUI=lambda: Props(static_mesh_import_data=Props()),
            FBXImportType=NS(FBXIT_STATIC_MESH=1), FBXNormalImportMethod=NS(FBXNIM_IMPORT_NORMALS=1),
            VertexColorImportOption=NS(REPLACE="source"), Rotator=NS, Vector=lambda *v: v,
            MaterialShadingModel=NS(MSM_DEFAULT_LIT="lit"), MaterialSamplerType=NS(SAMPLERTYPE_COLOR="rgb"),
            MaterialExpressionVertexColor="paint", MaterialExpressionTextureSample="sample",
            MaterialExpressionMultiply="product", MaterialExpressionConstant="scalar",
            TextureAddress=NS(TA_WRAP="wrap", TA_CLAMP="clamp"),
            TextureCompressionSettings=NS(TC_DEFAULT="color"),
            TranslucencyLightingMode=NS(TLM_SURFACE_PER_PIXEL_LIGHTING="surface"),
            BlendMode=NS(BLEND_TRANSLUCENT="glass", BLEND_MASKED="mask", BLEND_OPAQUE="solid"),
            MaterialProperty=NS(MP_BASE_COLOR="base", MP_METALLIC="metal", MP_ROUGHNESS="rough",
                                MP_EMISSIVE_COLOR="light", MP_OPACITY_MASK="mask", MP_OPACITY="opacity"),
            log=self.logs.append, log_warning=self.warnings.append, log_error=self.errors.append)

    @staticmethod
    def connect(source, pin, target, key):
        assert source.mat is target.mat and key in ("A", "B") and pin == ""
        target.inputs[key] = source
        return True

    @staticmethod
    def link(source, pin, channel):
        assert pin == ("A" if channel == "mask" else "")
        source.mat.outputs[channel] = source
        return True

    def import_asset_tasks(self, tasks):
        for task in tasks:
            self.tasks.append(task)
            path = task.destination_path + "/" + task.destination_name
            assert path not in self.assets
            if task.filename.endswith(".fbx"):
                item = Mesh(task.destination_name)
            else:
                item = Texture(path=path)
            task.results = [item]
            self.assets[path] = item

    def create_asset(self, name, folder, cls, factory):
        path = folder + "/" + name
        assert path not in self.assets
        item = cls(path=path, outputs={})
        self.assets[path] = item
        return item


class Verify(unittest.TestCase):
    def test_real_sources_graphs_and_reordered_slots(self):
        editor = Editor()
        self.assertEqual(src.main(STAGE, editor.api), (list(MODELS), []))
        self.assertEqual(len(editor.assets), 17 + (13 if src.INEZ in MODELS else 0))
        self.assertEqual(sorted(editor.saved), sorted(editor.assets))
        self.assertTrue(all(p.startswith(src.DEST + "/") for p in editor.saved))
        self.assertFalse(editor.errors or editor.warnings)
        for job in editor.tasks:
            self.assertFalse(job.replace_existing or job.replace_existing_settings or job.save)
            self.assertTrue(job.automated)
            if job.filename.endswith(".fbx"):
                self.assertEqual(job.destination_path, src.DEST)
                opts = job.options
                self.assertFalse(opts.import_as_skeletal or opts.import_animations or
                                 opts.import_materials or opts.import_textures)
                data = opts.static_mesh_import_data
                self.assertTrue(data.combine_meshes and data.transform_vertex_to_absolute)
                self.assertFalse(data.auto_generate_collision or data.build_nanite or
                                 data.convert_scene or data.convert_scene_unit)
                self.assertEqual(data.vertex_color_import_option, "source")
                self.assertEqual(data.import_rotation.yaw, 180)
                self.assertEqual(data.import_uniform_scale, 1)
        for name, info in BOOK.items():
            mesh = editor.assets[src.DEST + "/" + name]
            for index, (label, spec) in enumerate(reversed(list(info["materials"].items()))):
                graph = mesh.materials[index]
                out = graph.outputs
                self.assertEqual(graph.get_name(), "M_" + label)
                self.assertTrue(graph.compiled)
                self.assertEqual(out["rough"].r, spec["rough"])
                self.assertEqual(out["metal"].r, spec["metal"])
                self.assertEqual(graph.two_sided, spec["double_sided"])
                base = out["base"]
                if spec["texture"]:
                    self.assertEqual(base.kind, "product")
                    self.assertEqual(base.inputs["A"].kind, "paint")
                    sampler = base.inputs["B"]
                    self.assertEqual(sampler.kind, "sample")
                    self.assertEqual(sampler.sampler_type, "rgb")
                    texture = sampler.texture
                    self.assertEqual(texture.get_name(), Path(spec["texture"]).stem)
                    self.assertTrue(texture.srgb)
                    self.assertFalse(texture.compression_no_alpha)
                    self.assertEqual(texture.address_x, "wrap" if name == src.INEZ else "clamp")
                    self.assertEqual(texture.address_y, texture.address_x)
                    if spec["alpha"]:
                        self.assertIs(out["mask"], sampler)
                        self.assertEqual(graph.blend_mode, "mask")
                        self.assertAlmostEqual(graph.opacity_mask_clip_value, .48)
                else:
                    self.assertEqual(base.kind, "paint")
                self.assertEqual("light" in out, spec["light"])
                if spec["light"]:
                    self.assertIs(out["light"].inputs["A"], base)
                    self.assertEqual(out["light"].inputs["B"].r, spec["power"])
                if spec["opacity"] < 1:
                    self.assertEqual(graph.blend_mode, "glass")
                    self.assertEqual(graph.translucency_lighting_mode, "surface")
                    self.assertEqual(out["opacity"].r, spec["opacity"])

    def test_repeat_and_foreign_assets(self):
        editor = Editor()
        src.main(STAGE, editor.api)
        editor.saved.clear()
        editor.tasks.clear()
        self.assertEqual(src.main(STAGE, editor.api), ([], list(MODELS)))
        self.assertFalse(editor.saved or editor.tasks)
        for rel in (src.STAGE, "Textures/T_Gannet_02", "Materials/M_GA_Sign_05"):
            editor = Editor()
            path = src.DEST + "/" + rel
            existing = editor.assets[path] = object()
            created, skipped = src.main(STAGE, editor.api)
            self.assertEqual(skipped, [src.STAGE])
            self.assertEqual(created, [k for k in MODELS if k != src.STAGE])
            self.assertIs(editor.assets[path], existing)
            self.assertFalse(any("GA_" in p or "T_Gannet" in p or src.STAGE in p for p in editor.saved))

    def test_stage_only(self):
        editor = Editor()
        with patch.object(Path, "exists", return_value=False):
            self.assertEqual(src.main(STAGE, editor.api), ([src.STAGE], []))
        self.assertEqual(len(editor.assets), 17)

    def test_wrong_units_pivot_direction_and_slots(self):
        info = BOOK[src.STAGE]
        for fail in ("scale", "offset", "mirror", "missing", "duplicate", "unknown"):
            mesh = Mesh(src.STAGE)
            slots = mesh.static_materials
            if fail == "scale":
                mesh.box.max.z *= 0.01
            if fail == "offset":
                mesh.box.min.x += 10
                mesh.box.max.x += 10
            if fail == "mirror":
                mesh.box.min.y, mesh.box.max.y = -600, 350
            if fail == "missing":
                slots.pop()
            if fail == "duplicate":
                slots[0] = slots[1]
            if fail == "unknown":
                slots[0].material_slot_name = "ALT"
            with self.subTest(fail=fail), self.assertRaises(RuntimeError):
                src.match_slots(mesh, info)
            self.assertFalse(mesh.materials)

    def test_invalid_texture_reference_rejected_before_any_write(self):
        for bad in ("../T_Gannet_02.png", "/T_Gannet_01.png", "T_Inez_03.png", None):
            data = json.loads((STAGE / "manifest.json").read_text(encoding="utf-8"))
            data[src.STAGE]["materials"]["GA_Sign_05"]["texture"] = bad
            editor = Editor()
            with patch.object(src.json, "loads", return_value=data), self.assertRaises(RuntimeError):
                src.main(STAGE, editor.api)
            self.assertFalse(editor.assets or editor.dirs or editor.saved)
            self.assertTrue(editor.errors)

    def test_failed_graph_is_reported_before_save(self):
        editor = Editor()
        editor.api.MaterialEditingLibrary.connect_material_property = lambda *args: False
        with self.assertRaisesRegex(RuntimeError, "Failed to connect"):
            src.main(STAGE, editor.api)
        self.assertFalse(editor.saved)
        self.assertTrue(editor.errors)


if __name__ == "__main__":
    unittest.main()
