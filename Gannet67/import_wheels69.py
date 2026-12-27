"""UE 5.4 Python import for the Vale rolling meshes.

Run after the Vale 66 vehicle import. Keep import_vale66.py and RunningGear/
beside this file in the extracted project. No level changes or replacements.
"""
import hashlib
import importlib.util
import json
import math
from pathlib import Path
import re


HOME = Path(__file__).resolve().parent
DEST = "/Game/Ebb/Vale69"
PALETTE = "/Game/Ebb/Vale66/Materials"
TRIMS = ("Cinder", "Patrol", "Meridian")
PARTS = ("Body", "FL", "FR", "RL", "RR")
MODELS = tuple(f"SM_Vale_{trim}_{part}" for trim in TRIMS for part in PARTS)
AXLE_X, HALF_TRACK, RADIUS = 163.787595, 83.598475, 40.3


def require(ok, reason):
    if not ok:
        raise RuntimeError("Vale 69 | " + reason)


def vale_importer():
    # Isolate DEST from the caller's Vale 66 module. The source checkout
    # stores its importer one level up. A release contains both side by side.
    for folder in (HOME, HOME.parent):
        path = folder / "import_vale66.py"
        if path.is_file():
            spec = importlib.util.spec_from_file_location("vale69_mesh_io", path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            module.DEST = DEST
            return module
    raise FileNotFoundError("Missing import_vale66.py in the project")


def offset(part):
    if part == "Body":
        return [0, 0, 0]
    return [AXLE_X if part[0] == "F" else -AXLE_X,
            -HALF_TRACK if part[1] == "L" else HALF_TRACK, RADIUS]


def material_path(trim, slot):
    return f"{PALETTE}/{trim}/MI_{trim}_{slot[3:]}"


def read_manifest(folder):
    """Validate every part and its file before beginning a new import."""
    folder = Path(folder)
    data = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    require(isinstance(data, dict) and set(data) == set(MODELS), "Expected three complete sets of five meshes")
    for name in MODELS:
        info = data[name]
        trim, part = name.split("_")[2:]
        require((trim, part) == (info["trim"], info["part"]), "Wrong assembly label for " + name)
        require(info["offset_ue_cm"] == offset(part), "Hub offset differs for " + name)
        require(info["rolling_radius_cm"] == (0 if part == "Body" else RADIUS), "Radius differs for " + name)
        slots = info["materials"]
        require(isinstance(slots, list) and slots and all(
            re.fullmatch(r"VA_[A-Za-z0-9_]{1,70}", slot) for slot in slots), "Bad material label for " + name)
        require(len({s.casefold() for s in slots}) == len(slots), "Duplicate slot for " + name)
        require(isinstance(info["triangles"], int) and info["triangles"] > 0, "Empty geometry " + name)
        lo, hi = info["bounds_ue_cm"]
        dims = info["dimensions_m"]
        require(len(lo) == len(hi) == len(dims) == 3 and all(
            math.isfinite(value) for value in lo + hi + dims), "Invalid dimensions for " + name)
        require(all(abs(b - a - d * 100) < .001 and d > 0 for a, b, d in zip(lo, hi, dims)),
                "Bounds disagree with dimensions for " + name)
        if part == "Body":
            require(5.3 < dims[0] < 5.5 and 2.09 < dims[1] < 2.11 and
                    1.2 < dims[2] < 1.7 and 6 < lo[2] < 8, "Invalid chassis for " + name)
            require("VA_Ceramic_clearcoat" in slots, "Missing chassis finish for " + name)
        else:
            require(set(slots) == {"VA_Ceramic_and_rubber", "VA_Brushed_aluminium"},
                    "Wrong wheel palette for " + name)
            require(abs(lo[0] + RADIUS) < .01 and abs(lo[2] + RADIUS) < .01 and
                    abs(hi[0] - RADIUS) < .01 and abs(hi[2] - RADIUS) < .01 and
                    .33 < dims[1] < .35, "Wrong tyre dimensions or pivot for " + name)
            require((lo[1] < -19 and 14 < hi[1] < 15) if part[1] == "L" else
                    (hi[1] > 19 and -15 < lo[1] < -14), "Wheel faces inward for " + name)
        raw = (folder / (name + ".fbx")).read_bytes()
        require(raw.startswith(b"Kaydara FBX Binary") and hashlib.sha256(raw).hexdigest() == info["sha256"],
                "Mismatched FBX for " + name)
    return data


def check_origin(mesh, info):
    box = mesh.get_bounding_box()
    for p, expected in zip((box.min, box.max), info["bounds_ue_cm"]):
        for axis, centimetres in zip("xyz", expected):
            require(abs(getattr(p, axis) - centimetres) < .5,
                    f"{mesh.get_name()} incorrect pivot or {axis} orientation")


def main(folder=None, ue=None):
    if ue is None:
        import unreal as ue
    folder = Path(folder) if folder is not None else HOME / "RunningGear"
    book = read_manifest(folder)
    library = ue.EditorAssetLibrary
    pending, skipped = [], []
    for name in MODELS:
        if library.does_asset_exist(DEST + "/" + name):
            skipped.append(name)
            ue.log_warning(f"Vale 69 | kept existing {name}")
        else:
            pending.append(name)
    if not pending:
        return [], skipped
    importer = vale_importer()
    materials = {}
    for name in pending:
        info = book[name]
        for label in info["materials"]:
            path = material_path(info["trim"], label)
            if path in materials:
                continue
            item = library.load_asset(path)
            require(isinstance(item, ue.MaterialInstanceConstant)
                    and item.get_path_name() == path + "." + path.rsplit("/", 1)[1],
                    "Run the Vale 66 material import first. Missing or incompatible " + path)
            materials[path] = item
    if not library.does_directory_exist(DEST):
        require(library.make_directory(DEST), "Cannot create " + DEST)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    created = []
    for name in pending:
        info = book[name]
        mesh, slots = importer.import_mesh(ue, tools, folder / (name + ".fbx"), info)
        check_origin(mesh, info)
        for i, label in enumerate(slots):
            finish = materials[material_path(info["trim"], label)]
            mesh.set_material(i, finish)
            require(mesh.get_material(i) == finish, name + " failed to assign " + label)
        importer.save(ue, mesh)
        created.append(name)
    ue.log(f"Vale 69 | {len(created)} created | {len(skipped)} preserved")
    return created, skipped


if __name__ == "__main__":
    main()
