"""Optional Unreal Editor 5.4 import of the Vale static vehicle set.

Keep this script beside Vehicles/. Imports to a dedicated content folder.
No asset replacements, reimports, level changes, or automatic placements.
"""
import json
import math
from pathlib import Path
import re

DEST = "/Game/Ebb/Vale66"
MODELS = ("SM_Vale_Cinder", "SM_Vale_Meridian", "SM_Vale_Patrol")
LIGHT_POWER = 2.2


def require(value, reason):
    if not value:
        raise RuntimeError("Vale 66 | " + reason)


def read_manifest(folder):
    book = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    require(isinstance(book, dict) and set(book) == set(MODELS), "Unexpected vehicle list")
    for name in MODELS:
        info = book[name]
        fbx = folder / (name + ".fbx")
        with fbx.open("rb") as handle:
            require(handle.read(18) == b"Kaydara FBX Binary", "Invalid binary FBX: " + fbx.name)
        dimensions = info["dimensions_m"]
        require(len(dimensions) == 3 and all(math.isfinite(v) and 0 < v < 10 for v in dimensions),
                "Bad dimensions for " + name)
        require(isinstance(info["triangles"], int) and info["triangles"] > 0, name + " has no geometry")
        slots = info["materials"]
        require(slots and len({k.casefold() for k in slots}) == len(slots), name + " slot collision")
        for label, spec in slots.items():
            require(re.fullmatch(r"VA_[A-Za-z0-9_]{1,70}", label), "Invalid material slot " + label)
            require(all(math.isfinite(spec[k]) and 0 <= spec[k] <= 1 for k in ("metal", "rough")),
                    "Bad PBR properties for " + label)
            require(isinstance(spec["light"], bool) and spec["clear"] in (0, 1),
                    "Unsupported finish on " + label)
    return book


def set_fields(obj, **values):
    for key, value in values.items():
        obj.set_editor_property(key, value)
    return obj


def match_slots(mesh, info):
    name = mesh.get_name()
    box = mesh.get_bounding_box()
    for axis, metres in zip("xyz", info["dimensions_m"]):
        cm = getattr(box.max, axis) - getattr(box.min, axis)
        require(abs(cm - 100 * metres) < 2, f"{name} unexpected {axis} dimension: {cm:.2f} cm")
    expected = {label.casefold(): label for label in info["materials"]}
    slots = mesh.get_editor_property("static_materials")
    require(len(slots) == len(expected), "Slot count differs for " + name)
    matched = []
    for slot in slots:
        labels = [str(slot.get_editor_property(field)).casefold()
                  for field in ("imported_material_slot_name", "material_slot_name")]
        label = next((expected[s] for s in labels if s in expected), None)
        require(label is not None and label not in matched,
                f"{name} unknown or repeated slot {labels!r}")
        matched.append(label)
    return matched


def import_mesh(ue, tools, path, info):
    name = path.stem
    options = set_fields(
        ue.FbxImportUI(), automated_import_should_detect_type=False,
        import_as_skeletal=False, import_mesh=True, import_materials=False,
        import_textures=False, import_animations=False, override_full_name=True,
        mesh_type_to_import=ue.FBXImportType.FBXIT_STATIC_MESH)
    # The Blender exporter stores centimetre scaling and a half-turn in the
    # FBX model transform. Apply that transform exactly once and face +X.
    set_fields(
        options.get_editor_property("static_mesh_import_data"),
        combine_meshes=True, convert_scene=False, convert_scene_unit=False,
        transform_vertex_to_absolute=True, import_uniform_scale=1.0,
        import_rotation=ue.Rotator(roll=0.0, pitch=0.0, yaw=180.0),
        import_translation=ue.Vector(0.0, 0.0, 0.0),
        build_nanite=False, auto_generate_collision=False, generate_lightmap_u_vs=False,
        normal_import_method=ue.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS,
        vertex_color_import_option=ue.VertexColorImportOption.REPLACE)
    task = set_fields(
        ue.AssetImportTask(), filename=str(path), destination_path=DEST,
        destination_name=name, automated=True, replace_existing=False,
        replace_existing_settings=False, save=False, options=options)
    require(not ue.EditorAssetLibrary.does_asset_exist(DEST + "/" + name), "Destination occupied")
    tools.import_asset_tasks([task])
    result = list(task.get_objects())
    require(len(result) == 1 and isinstance(result[0], ue.StaticMesh),
            "Expected a single new static mesh for " + name)
    mesh = result[0]
    require(mesh.get_path_name() == f"{DEST}/{name}.{name}", "Unexpected FBX output for " + name)
    return mesh, match_slots(mesh, info)


def save(ue, obj):
    require(ue.EditorAssetLibrary.save_loaded_asset(obj, False), "Could not save " + obj.get_path_name())


def new_asset(ue, tools, folder, name, cls, factory):
    path = folder + "/" + name
    require(not ue.EditorAssetLibrary.does_asset_exist(path), "Destination occupied: " + path)
    item = tools.create_asset(name, folder, cls, factory())
    require(isinstance(item, cls) and item.get_path_name() == path + "." + name,
            "Could not create " + path)
    return item


def make_parent(ue, tools, folder, name, coated):
    graph = new_asset(ue, tools, folder, name, ue.Material, ue.MaterialFactoryNew)
    edit = ue.MaterialEditingLibrary
    # These files use a binary coat weight. Two parents keep the standard
    # material path available for lamps, trim, tyres and smoked glazing.
    kind = ue.MaterialShadingModel
    set_fields(graph, shading_model=kind.MSM_CLEAR_COAT if coated else kind.MSM_DEFAULT_LIT)

    def node(cls, x, y, **values):
        item = edit.create_material_expression(graph, cls, x, y)
        require(item is not None, "Could not build " + name)
        return set_fields(item, **values)

    def parameter(label, height, default):
        return node(ue.MaterialExpressionScalarParameter, -690, height,
                    parameter_name=label, default_value=default)

    paint = node(ue.MaterialExpressionVertexColor, -690, -330)
    metal = parameter("Metallic", -80, 0.0)
    rough = parameter("Roughness", 100, 0.5)
    strength = parameter("LampPower", 310, 0.0)
    glow = node(ue.MaterialExpressionMultiply, -330, 270)
    require(edit.connect_material_expressions(paint, "", glow, "A"), name + " lamp colour")
    require(edit.connect_material_expressions(strength, "", glow, "B"), name + " lamp power")
    prop = ue.MaterialProperty
    for expression, output in ((paint, prop.MP_BASE_COLOR), (metal, prop.MP_METALLIC),
                               (rough, prop.MP_ROUGHNESS), (glow, prop.MP_EMISSIVE_COLOR)):
        require(edit.connect_material_property(expression, "", output), name + " material output")
    edit.recompile_material(graph)
    save(ue, graph)
    return graph


def make_instance(ue, tools, folder, name, spec, parent):
    item = new_asset(ue, tools, folder, name, ue.MaterialInstanceConstant,
                     ue.MaterialInstanceConstantFactoryNew)
    edit = ue.MaterialEditingLibrary
    edit.set_material_instance_parent(item, parent)
    for label, value in (("Metallic", spec["metal"]), ("Roughness", spec["rough"]),
                         ("LampPower", LIGHT_POWER if spec["light"] else 0.0)):
        require(edit.set_material_instance_scalar_parameter_value(item, label, float(value)),
                name + " " + label)
    edit.update_material_instance(item)
    save(ue, item)
    return item


def main(folder=None, ue=None):
    if ue is None:
        import unreal as ue
    source = Path(folder) if folder else Path(__file__).resolve().parent / "Vehicles"
    book = read_manifest(source)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    library = ue.EditorAssetLibrary
    created, skipped = [], []
    for name in MODELS:
        info = book[name]
        trim = name.removeprefix("SM_Vale_")
        folder = f"{DEST}/Materials/{trim}"
        parents = {False: "M_Vale66_" + trim, True: "M_Vale66_" + trim + "_Coat"}
        labels = {k: f"MI_{trim}_{k[3:]}" for k in info["materials"]}
        # Fully separate trim namespaces let one car be installed without
        # changing any existing mesh, graph or user-tuned instance.
        paths = [DEST + "/" + name] + [folder + "/" + x for x in (*parents.values(), *labels.values())]
        collision = next((p for p in paths if library.does_asset_exist(p)), None)
        if collision:
            ue.log_warning(f"Vale 66 | skipped {name}, occupied path {collision}")
            skipped.append(name)
            continue
        for dest in (DEST, folder):
            if not library.does_directory_exist(dest):
                require(library.make_directory(dest), "Could not create " + dest)
        mesh, slots = import_mesh(ue, tools, source / (name + ".fbx"), info)
        bases = {k: make_parent(ue, tools, folder, label, k) for k, label in parents.items()}
        for index, key in enumerate(slots):
            spec = info["materials"][key]
            finish = make_instance(ue, tools, folder, labels[key], spec, bases[bool(spec["clear"])])
            mesh.set_material(index, finish)
            require(mesh.get_material(index) == finish, f"{name} assignment failed for {key}")
        save(ue, mesh)
        created.append(name)
        ue.log(f"Vale 66 | {name} | {len(slots)} named slots")
    ue.log(f"Vale 66 | complete | {len(created)} created | {len(skipped)} skipped")
    return created, skipped


if __name__ == "__main__":
    main()
