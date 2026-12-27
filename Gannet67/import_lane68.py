"""Run once using Execute Python Script in the Unreal Editor 5.4 Tools menu.

Extract the entire bundle before running. Keep Stage, Inez, Crossing and
Vehicles beside this script. June/ and Lesson/ are optional. All source sets
are checked before the first import. Occupied paths are skipped, preserving
existing meshes and recordings. Voice clips are counted separately.
The project places these static meshes at runtime. No level is edited here.
"""
import importlib.util
import json
from pathlib import Path
import re
import wave

HOME = Path(__file__).resolve().parent
CROSSING = "SM_Pearl_Crossing"
JUNE = "SM_June_Blake"
VOICES = ("SC_Perry", "SC_June")


def helper(name):
    # The release groups all three scripts together. The source tree
    # keeps the car importer at the top of the corresponding release.
    for folder in (HOME, HOME.parent):
        path = folder / (name + ".py")
        if path.is_file():
            spec = importlib.util.spec_from_file_location(name, path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            return module
    raise FileNotFoundError("Missing " + name + ".py. Extract the full project before importing.")


def june_adapter():
    # Each helper() call builds an isolated module. This copy applies the
    # actor workflow (foot pivot and wrapping textures) to June's own
    # slot and texture prefixes. The original module still imports Inez.
    actor = helper("import_gannet67")
    actor.INEZ = JUNE
    actor.LAYOUT = {JUNE: ("June", "JB", "June", [0, 0, 0])}
    return actor


def crossing_info(folder, stage):
    """Check the full 27.5-metre stretch, longer than the individual shop."""
    require = stage.require
    data = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    require(set(data) == {CROSSING}, "Missing Pearl Crossing manifest entry")
    info = data[CROSSING]
    with (folder / (CROSSING + ".fbx")).open("rb") as stream:
        require(stream.read(18) == b"Kaydara FBX Binary", "Expected the binary crossing FBX")
    require(info["three_origin_xyz"] == [27, .155, 12.5] and info["floor_z_m"] == 0,
            "Pearl Crossing must share the Gannet Bakery pivot")
    require(info["axis"] == "Blender XYZ = game X, -Z, Y relative to origin",
            "Unexpected Pearl Crossing axes")
    low, high = info["bounds_m"]
    size = info["dimensions_m"]
    for row, expected in ((low, [-5, 3.5, -.3385]), (high, [5, 31, 8.935])):
        require(len(row) == 3 and all(stage.number(n) and abs(n - d) < .02 for n, d in zip(row, expected)),
                "Pearl Crossing bounds do not line up with the bakery and road")
    require(len(size) == 3 and all(stage.number(d) and abs(b-a-d) < .001 for a, b, d in zip(low, high, size)),
            "Incorrect dimensions in Pearl Crossing manifest")
    require(type(info["triangles"]) is int and info["triangles"] > 0 and
            all(info["sources"].get(part, 0) > 0 for part in ("Pearl", "Crossing", "Lettering", "Shopfront")),
            "Incomplete laundry or street. Use the full build with the Pearl interior.")
    slots = info["materials"]
    require(slots and len(slots) == len({k.casefold() for k in slots}), "Invalid crossing material list")
    for label, spec in slots.items():
        require(re.fullmatch(r"PC_[A-Za-z0-9_]{1,58}", label), "Invalid crossing slot " + label)
        require(all(stage.number(spec[k]) and 0 <= spec[k] <= 1 for k in ("metal", "rough", "opacity"))
                and spec["opacity"] > 0 and spec["clear"] == 0, "Invalid crossing finish " + label)
        require(all(type(spec[k]) is bool for k in ("alpha", "double_sided", "light"))
                and spec["vertex_color"] is True, "Expected vertex colour on " + label)
        require(stage.number(spec["power"]) and spec["power"] >= 0 and
                spec["light"] == (spec["power"] > 0), "Invalid crossing emission " + label)
        texture = spec["texture"]
        require(not spec["alpha"] or (texture and spec["opacity"] == 1), "Invalid alpha mask " + label)
        if texture is not None:
            require(isinstance(texture, str) and re.fullmatch(r"T_Pearl_\d+\.png", texture),
                    "Invalid Pearl texture name on " + label)
            stage.check_png(folder / texture, spec["alpha"])
    return info


def voice_sources(folder):
    """If included, both recordings must be complete before any import starts."""
    if not folder.exists():
        return ()
    paths = tuple(folder / (label + ".wav") for label in VOICES)
    for path in paths:
        try:
            with path.open("rb") as stream, wave.open(stream, "rb") as audio:
                if (audio.getcomptype(), audio.getnchannels(), audio.getsampwidth(),
                        audio.getframerate()) != ("NONE", 1, 2, 32000):
                    raise ValueError("expected a mono 16-bit PCM WAV at 32000 Hz")
                remaining = audio.getnframes()
                if not remaining:
                    raise ValueError("empty recording")
                while remaining:
                    count = min(remaining, 32000)
                    if len(audio.readframes(count)) != count * 2:
                        raise ValueError("truncated audio data")
                    remaining -= count
        except (OSError, EOFError, wave.Error, ValueError) as exc:
            raise ValueError(f"Cannot read {path}. {exc}") from exc
    return paths


def install_voices(ue, tools, stage, clips):
    if not clips:
        return
    library = ue.EditorAssetLibrary
    added = 0
    for path in clips:
        target = stage.DEST + "/" + path.stem
        if library.does_asset_exist(target):
            ue.log_warning(f"Pearl 68 | Existing clip path {target} left unchanged")
            continue
        sound = stage.import_file(ue, tools, path, stage.DEST, ue.SoundWave)
        stage.require(library.save_loaded_asset(sound, False), "Cannot save " + target)
        added += 1
    ue.log(f"Pearl 68 | Voice clips | {added} created | {len(clips)-added} skipped")


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    try:
        stage, vale = helper("import_gannet67"), helper("import_vale66")
        models = [
            (stage, "Stage", stage.STAGE, stage.read_manifest(root / "Stage")),
            (stage, "Inez", stage.INEZ, stage.read_manifest(root / "Inez", stage.INEZ)),
            (stage, "Crossing", CROSSING, crossing_info(root / "Crossing", stage)),
        ]
        if (root / "June").exists():
            actor = june_adapter()
            models.append((actor, "June", JUNE, actor.read_manifest(root / "June", JUNE)))
        vale.read_manifest(root / "Vehicles")
        clips = voice_sources(root / "Lesson")
        created, skipped = [], []
        tools = ue.AssetToolsHelpers.get_asset_tools()
        for adapter, folder, model, info in models:
            added = adapter.install(ue, tools, root / folder, model, info)
            (created if added else skipped).append(model)
        cars, parked = vale.main(root / "Vehicles", ue)
        created.extend(cars)
        skipped.extend(parked)
        install_voices(ue, tools, stage, clips)
        ue.log(f"Pearl 68 | Finished | {len(created)} created | {len(skipped)} skipped")
        if skipped:
            ue.log_warning("Pearl 68 | Check existing assets for " + ", ".join(skipped))
        return created, skipped
    except Exception as exc:
        ue.log_error(f"Pearl 68 | Import failed. {exc} Check folders in {root}. "
                     "Previously created assets are left in place.")
        raise


if __name__ == "__main__":
    main()
