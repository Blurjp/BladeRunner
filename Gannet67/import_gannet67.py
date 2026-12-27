"""Import the Gannet Bakery stage and optional Inez Ward still in Unreal Editor 5.4.

Execute this script beside Stage/ and optional Inez/. A model is skipped when
any of its destination paths is occupied. No level or existing asset is edited.
"""
import json
import math
from pathlib import Path
import re
import struct

DEST = "/Game/Ebb/Gannet67"
TEXTURES = DEST + "/Textures"
MATERIALS = DEST + "/Materials"
STAGE = "SM_Gannet_Bakery"
INEZ = "SM_Inez_Ward"
LAYOUT = {
    STAGE: ("Stage", "GA", "Gannet", [27, 0.155, 12.5]),
    INEZ: ("Inez", "IW", "Inez", [0, 0, 0]),
}
TAG = "Gannet 67 | "


def require(ok, message):
    if not ok:
        raise RuntimeError(TAG + message)


def fields(item, **values):
    for key, value in values.items():
        item.set_editor_property(key, value)
    return item


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def check_png(path, alpha):
    with path.open("rb") as stream:
        data = stream.read(26)
    require(len(data) == 26 and data[:16] == b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR",
            "Bad PNG header in " + path.name)
    w, h, depth, mode = struct.unpack(">IIBB", data[16:])
    require(0 < w <= 16384 and 0 < h <= 16384 and depth == 8 and mode in (2, 6),
            "Expected 8-bit RGB or RGBA in " + path.name)
    require(not alpha or mode == 6, "Missing cutout alpha channel in " + path.name)


def read_manifest(source, model=STAGE, *, max_dimension=20):
    """Validate the whole source set before making any Content Browser changes."""
    _, prefix, family, origin = LAYOUT[model]
    book = json.loads((source / "manifest.json").read_text(encoding="utf-8"))
    require(isinstance(book, dict) and set(book) == {model}, "Unexpected model in " + str(source))
    info = book[model]
    with (source / (model + ".fbx")).open("rb") as stream:
        require(stream.read(18) == b"Kaydara FBX Binary", "Expected binary FBX for " + model)
    require(info["three_origin_xyz"] == origin and info["floor_z_m"] == 0,
            "Wrong pivot for " + model)
    require(info["axis"] == "Blender XYZ = game X, -Z, Y relative to origin",
            "Unexpected axis convention for " + model)
    require(type(info["triangles"]) is int and info["triangles"] > 0, "Empty mesh " + model)
    low, high = info["bounds_m"]
    size = info["dimensions_m"]
    for row in (low, high, size):
        require(len(row) == 3 and all(number(v) for v in row), "Bad dimensions for " + model)
    require(all(0 < d < max_dimension and abs(b - a - d) < .001 for a, b, d in zip(low, high, size)),
            "Inconsistent dimensions for " + model)
    slots = info["materials"]
    require(isinstance(slots, dict) and slots and len({k.casefold() for k in slots}) == len(slots),
            "Empty or duplicate material slots for " + model)
    for label, spec in slots.items():
        require(re.fullmatch(prefix + r"_[a-zA-Z0-9_]{1,58}", label), "Invalid material slot " + label)
        require(all(number(spec[k]) and 0 <= spec[k] <= 1 for k in ("metal", "rough", "opacity"))
                and spec["clear"] == 0 and spec["opacity"] > 0, "Invalid finish on " + label)
        require(spec["vertex_color"] is True and
                all(type(spec[k]) is bool for k in ("alpha", "double_sided", "light")),
                "Invalid material flags on " + label)
        require(number(spec["power"]) and spec["power"] >= 0 and
                spec["light"] == (spec["power"] > 0), "Bad emission on " + label)
        texture = spec["texture"]
        require(not spec["alpha"] or (texture and spec["opacity"] == 1),
                "Invalid alpha cutout on " + label)
        if texture is not None:
            require(isinstance(texture, str) and re.fullmatch(r"T_" + family + r"_[0-9]+\.png", texture),
                    "Invalid texture name on " + label)
            check_png(source / texture, spec["alpha"])
    return info


def expected_bounds_cm(info):
    # Blender Y is negative game Z. Flip the two extrema as well as their
    # signs. Checking both limits catches an inverted facade or a moved pivot.
    lo, hi = info["bounds_m"]
    return ((100 * lo[0], -100 * hi[1], 100 * lo[2]),
            (100 * hi[0], -100 * lo[1], 100 * hi[2]))


def match_slots(mesh, info):
    box = mesh.get_bounding_box()
    for label, pt, expected in zip(("min", "max"), (box.min, box.max), expected_bounds_cm(info)):
        for axis, target in zip("xyz", expected):
            actual = getattr(pt, axis)
            require(abs(actual - target) < 2.0,
                    f"{mesh.get_name()} {label}.{axis} is {actual:.2f} cm, expected {target:.2f}. "
                    "Check FBX units, pivot and orientation.")
    slots = mesh.get_editor_property("static_materials")
    expected = {label.casefold(): label for label in info["materials"]}
    require(len(slots) == len(expected), "Wrong number of FBX slots on " + mesh.get_name())
    result = []
    for slot in slots:
        labels = [str(slot.get_editor_property(key)).casefold()
                  for key in ("imported_material_slot_name", "material_slot_name")]
        value = next((expected[s] for s in labels if s in expected), None)
        require(value and value not in result,
                f"{mesh.get_name()} unknown or repeated FBX slot {labels!r}")
        result.append(value)
    return result


def ensure_free(ue, path):
    require(not ue.EditorAssetLibrary.does_asset_exist(path), "Path already occupied " + path)


def checked(asset, cls, path):
    require(isinstance(asset, cls) and asset.get_path_name() == path + "." + path.rsplit("/", 1)[1],
            "Expected exactly " + path + " with the requested asset class")
    return asset


def import_file(ue, tools, file, folder, cls, options=None):
    path = folder + "/" + file.stem
    ensure_free(ue, path)
    task = fields(ue.AssetImportTask(), filename=str(file), destination_path=folder,
                  destination_name=file.stem, automated=True, replace_existing=False,
                  replace_existing_settings=False, save=False)
    if options is not None:
        fields(task, options=options)
    tools.import_asset_tasks([task])
    outputs = list(task.get_objects())
    require(len(outputs) == 1, "Expected one asset from " + str(file))
    return checked(outputs[0], cls, path)


def import_mesh(ue, tools, file, info):
    opts = fields(ue.FbxImportUI(), automated_import_should_detect_type=False, import_mesh=True,
                  import_as_skeletal=False, import_materials=False, import_textures=False,
                  import_animations=False, override_full_name=True,
                  mesh_type_to_import=ue.FBXImportType.FBXIT_STATIC_MESH)
    # Both FBXs contain their centimetre scaling in the object transform.
    # After the Blender half-turn and UE handedness flip, the stage uses
    # XYZ cm = [(x-27)*100, (z-12.5)*100, (y-.155)*100] at the doorway.
    fields(opts.get_editor_property("static_mesh_import_data"), combine_meshes=True,
           convert_scene=False, convert_scene_unit=False, transform_vertex_to_absolute=True,
           import_rotation=ue.Rotator(roll=0.0, pitch=0.0, yaw=180.0),
           import_translation=ue.Vector(0, 0, 0), import_uniform_scale=1.0,
           build_nanite=False, auto_generate_collision=False, generate_lightmap_u_vs=False,
           normal_import_method=ue.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS,
           vertex_color_import_option=ue.VertexColorImportOption.REPLACE)
    mesh = import_file(ue, tools, file, DEST, ue.StaticMesh, opts)
    return mesh, match_slots(mesh, info)


def material(ue, tools, label, spec, textures):
    name = "M_" + label
    path = MATERIALS + "/" + name
    ensure_free(ue, path)
    mat = checked(tools.create_asset(name, MATERIALS, ue.Material, ue.MaterialFactoryNew()),
                  ue.Material, path)
    api, prop = ue.MaterialEditingLibrary, ue.MaterialProperty
    fields(mat, two_sided=spec["double_sided"], shading_model=ue.MaterialShadingModel.MSM_DEFAULT_LIT)
    if spec["opacity"] < 1:
        fields(mat, blend_mode=ue.BlendMode.BLEND_TRANSLUCENT,
               translucency_lighting_mode=ue.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING)
    elif spec["alpha"]:
        fields(mat, blend_mode=ue.BlendMode.BLEND_MASKED, opacity_mask_clip_value=0.48)
    else:
        fields(mat, blend_mode=ue.BlendMode.BLEND_OPAQUE)

    def node(cls, x, y, **settings):
        item = api.create_material_expression(mat, cls, x, y)
        require(item is not None, "Cannot create expression for " + name)
        return fields(item, **settings)

    def output(item, channel, pin=""):
        require(api.connect_material_property(item, pin, channel),
                f"Failed to connect {channel} on {name}")

    def scalar(value, x, y):
        return node(ue.MaterialExpressionConstant, x, y, r=float(value))

    def multiply(a, b, x, y):
        op = node(ue.MaterialExpressionMultiply, x, y)
        for src, key in ((a, "A"), (b, "B")):
            require(api.connect_material_expressions(src, "", op, key),
                    "Could not connect " + name + " multiply " + key)
        return op

    # Some atlases have the vertex paint baked into their base colour.
    baked = spec.get("vertex_color", True) is False and spec["texture"]
    tint = None if baked else node(ue.MaterialExpressionVertexColor, -980, -310)
    if spec["texture"]:
        # The texture's RGB sampler converts sRGB to linear. Its alpha
        # channel goes straight to the mask, independent of vertex colour.
        sample = node(ue.MaterialExpressionTextureSample, -990, -60,
                      texture=textures[spec["texture"]], sampler_type=ue.MaterialSamplerType.SAMPLERTYPE_COLOR)
        tint = sample if baked else multiply(tint, sample, -620, -260)
        if spec["alpha"]:
            output(sample, prop.MP_OPACITY_MASK, "A")
    output(tint, prop.MP_BASE_COLOR)
    output(scalar(spec["metal"], -340, -30), prop.MP_METALLIC)
    output(scalar(spec["rough"], -340, 75), prop.MP_ROUGHNESS)
    if spec["light"]:
        output(multiply(tint, scalar(spec["power"], -570, 248), -330, 208), prop.MP_EMISSIVE_COLOR)
    if spec["opacity"] < 1:
        output(scalar(spec["opacity"], -340, 335), prop.MP_OPACITY)
    api.recompile_material(mat)
    return mat


def install(ue, tools, folder, model, info, *, wrap_textures=()):
    library = ue.EditorAssetLibrary
    slots = info["materials"]
    names = sorted({s["texture"] for s in slots.values() if s["texture"]})
    paths = [DEST + "/" + model]
    paths.extend(TEXTURES + "/" + Path(name).stem for name in names)
    paths.extend(MATERIALS + "/M_" + label for label in slots)
    collision = next((p for p in paths if library.does_asset_exist(p)), None)
    if collision:
        ue.log_warning(TAG + f"Skipped {model}. Existing asset at {collision}. No replacements.")
        return False
    for path in (DEST, MATERIALS, TEXTURES):
        if not library.does_directory_exist(path):
            require(library.make_directory(path), "Cannot create " + path)
    mesh, order = import_mesh(ue, tools, folder / (model + ".fbx"), info)
    textures, graphs = {}, []
    for name in names:
        image = import_file(ue, tools, folder / name, TEXTURES, ue.Texture2D)
        # Inez uses repeating coordinates on the face, coat and hair.
        repeat = model == INEZ or name in wrap_textures
        address = ue.TextureAddress.TA_WRAP if repeat else ue.TextureAddress.TA_CLAMP
        textures[name] = fields(image, compression_settings=ue.TextureCompressionSettings.TC_DEFAULT,
                                compression_no_alpha=False, srgb=True, address_x=address, address_y=address)
    for i, label in enumerate(order):
        graph = material(ue, tools, label, slots[label], textures)
        mesh.set_material(i, graph)
        require(mesh.get_material(i) == graph, "Cannot bind " + label + " on " + model)
        graphs.append(graph)
    # Delay all explicit writes until the dimensions, materials and slots
    # are verified. Save the references before the mesh that uses them.
    for obj in [*textures.values(), *graphs, mesh]:
        require(library.save_loaded_asset(obj, False), "Cannot save " + obj.get_path_name())
    ue.log(TAG + f"READY | {mesh.get_path_name()} | {len(graphs)} slots | {len(textures)} textures")
    return True


def main(folder=None, ue=None):
    if ue is None:
        import unreal as ue
    source = Path(folder).resolve() if folder else Path(__file__).resolve().parent / "Stage"
    created, skipped = [], []
    try:
        plans = [(source, STAGE, read_manifest(source))]
        actor = source.parent / LAYOUT[INEZ][0]
        if actor.exists():
            plans.append((actor, INEZ, read_manifest(actor, INEZ)))
        tools = ue.AssetToolsHelpers.get_asset_tools()
        for directory, model, info in plans:
            result = install(ue, tools, directory, model, info)
            (created if result else skipped).append(model)
    except Exception as exc:
        ue.log_error(TAG + f"Import failed. {exc} Check {source.parent} and the Output Log. "
                     "Any assets already created were left in place.")
        raise
    ue.log(TAG + f"Finished | {len(created)} created | {len(skipped)} skipped")
    return created, skipped


if __name__ == "__main__":
    main()
