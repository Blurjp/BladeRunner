"""Import SM_Bell_Road into Unreal Editor 5.4.

Keep Boulevard/, optional Signals/ and import_gannet67.py here. Place the mesh
at the same location and orientation as Pearl Crossing. The central 10 m
is left open for the existing shops. This script does not modify levels.
"""
import importlib.util
import json
from pathlib import Path

HOME = Path(__file__).resolve().parent
MODEL = "SM_Bell_Road"
SIGNALS = "SM_Bell_Signals"
SIGNAL_SLOTS = {"SG_Sign_01", "SG_Metal_02", "SG_Finish_03", "SG_Lamp_04", "SG_Lamp_05"}
TAG = "Bell Road 69 | "
TEXTURES = {"BR_Asphalt": "T_Bell_01.png", "BR_Windows": "T_Bell_02.png", "BR_Signs": "T_Bell_03.png"}
LABELS = set(TEXTURES) | {"BR_Stone", "BR_Alloy", "BR_Tiles", "BR_Practical", "BR_Water", "BR_Tar", "BR_Enamel"}


def load_adapter():
    path = HOME / "import_gannet67.py"
    spec = importlib.util.spec_from_file_location("bell_road_adapter", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.TAG = TAG
    return module


def read_manifest(folder, adapter=None):
    """Preflight all three atlases, metadata and the shared-pivot FBX."""
    api = adapter or load_adapter()
    require = api.require
    folder = Path(folder)
    data = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    require(isinstance(data, dict) and set(data) == {MODEL}, "Unexpected boulevard model")
    info = data[MODEL]
    with (folder / (MODEL + ".fbx")).open("rb") as handle:
        require(handle.read(18) == b"Kaydara FBX Binary", "Invalid Bell Road FBX")
    require(info["three_origin_xyz"] == [27, .155, 12.5] and info["floor_z_m"] == 0,
            "The street must share the Gannet Bakery threshold pivot")
    require(info["axis"] == "Blender XYZ = game X, -Z, Y relative to origin", "Unexpected street axes")
    require(info["stops"] == {"East Steps": [70, -1.78, 0], "West Pier": [-80, -22.9, 0]},
            "Shifted East Steps or West Pier stop")
    low, high = info["bounds_m"]
    size = info["dimensions_m"]
    for row in (low, high, size):
        require(len(row) == 3 and all(api.number(x) for x in row), "Invalid road bounds")
    require(all(abs(b-a-d) < .001 for a, b, d in zip(low, high, size)), "Inconsistent street dimensions")
    require(-195 < low[0] < -175 and 175 < high[0] < 195 and -70 < low[1] < -50 and
            80 < high[1] < 95 and -2 < low[2] < 0 and 95 < high[2] < 205,
            "Wrong street scale or skyline extent")
    parts = info["sources"]
    require(set(parts) == {"Road", "Arcade", "Avenue", "Skyline", "Transit"} and
            all(type(n) is int and n > 0 for n in parts.values()) and
            info["triangles"] == sum(parts.values()), "Incomplete street geometry")
    check_materials(folder, api, info, LABELS, TEXTURES)
    return info


def check_materials(folder, api, info, labels, textures):
    require = api.require
    require(set(info["materials"]) == labels, "Missing or unexpected Bell Road slots")
    for label, entry in info["materials"].items():
        require(entry["vertex_color"] is True and entry["clear"] == 0 and
                entry["double_sided"] is False and entry["alpha"] is False and entry["opacity"] == 1,
                "Invalid street material flags for " + label)
        require(all(api.number(entry[k]) and 0 <= entry[k] <= 1 for k in ("metal", "rough")),
                "Invalid surface properties for " + label)
        require(api.number(entry["power"]) and entry["power"] >= 0 and
                entry["light"] is (entry["power"] > 0), "Invalid light on " + label)
        require(entry["texture"] == textures.get(label), "Unexpected texture for " + label)
        if entry["texture"]:
            api.check_png(folder / entry["texture"], False)


def read_signals(folder, adapter=None):
    """Validate the paired fixtures separately, leaving both central shops untouched."""
    folder = Path(folder)
    api = adapter or load_adapter()
    require = api.require
    data = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    require(isinstance(data, dict) and set(data) == {SIGNALS}, "Unexpected signal model")
    info = data[SIGNALS]
    with (folder / (SIGNALS + ".fbx")).open("rb") as handle:
        require(handle.read(18) == b"Kaydara FBX Binary", "Invalid signal FBX")
    require(info["three_origin_xyz"] == [27, .155, 12.5] and info["floor_z_m"] == 0 and
            info["axis"] == "Blender XYZ = game X, -Z, Y relative to origin", "Wrong signal pivot or axes")
    lo, hi = info["bounds_m"]
    for values, expected in ((lo, [-80.5635, 1.222, -.05]), (hi, [70.4955, 23.8535, 2.823])):
        require(len(values) == 3 and all(api.number(n) and abs(n-t)<.02 for n,t in zip(values, expected)),
                "Signal props do not match East Steps and West Pier")
    require(len(info["dimensions_m"]) == 3 and all(api.number(d) and abs(d-b+a)<.001
            for a,b,d in zip(lo,hi,info["dimensions_m"])), "Invalid signal dimensions")
    require(type(info["triangles"]) is int and info["triangles"] > 0 and
            all(info["sources"].get(k, 0) > 0 for k in ("EastSteps", "WestPier")), "Incomplete signals")
    check_materials(folder, api, info, SIGNAL_SLOTS, {"SG_Sign_01": "T_Signals_01.png"})
    return info


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    folder = root / "Boulevard"
    try:
        api = load_adapter()
        models = [(folder, MODEL, read_manifest(folder, api))]
        signals = root / "Signals"
        if signals.exists():
            models.append((signals, SIGNALS, read_signals(signals, api)))
        created, skipped = [], []
        tools = ue.AssetToolsHelpers.get_asset_tools()
        for source, name, info in models:
            added = api.install(ue, tools, source, name, info)
            (created if added else skipped).append(name)
        return created, skipped
    except Exception as exc:
        ue.log_error(f"{TAG}Could not import assets from {root}. {exc} Existing assets are preserved.")
        raise


if __name__ == "__main__":
    main()
