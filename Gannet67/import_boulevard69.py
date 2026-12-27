"""One More Green | Run this file once with Unreal Editor's Execute Python Script.

Extract the whole project first. Keep this script next to Gannet.uproject
and the other importers. All 24 static meshes and both lesson recordings
are required for this edition. No levels or existing assets are changed.
"""
import importlib.util
from pathlib import Path


HOME = Path(__file__).resolve().parent
TAG = "One More Green 69 | "
FOLDERS = ("Stage", "Inez", "Crossing", "June", "Lesson", "Vehicles",
           "RunningGear", "Boulevard", "Signals")


def importers():
    """Use paths relative to this file, without changing the editor's sys.path."""
    path = HOME / "import_lane68.py"
    spec = importlib.util.spec_from_file_location("boulevard_lane68", path)
    lane = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(lane)
    return lane, lane.helper("import_wheels69"), lane.helper("import_road69")


def preflight(root, lane, wheels, road):
    missing = [name for name in FOLDERS if not (root / name).is_dir()]
    if missing:
        raise FileNotFoundError("Missing project folders " + ", ".join(missing))
    # The lane importer validates its original source set before writing.
    # Also check everything the later importers need before starting lane.
    road.read_manifest(root / "Boulevard")
    road.read_signals(root / "Signals")
    parts = wheels.read_manifest(root / "RunningGear")
    cars = lane.helper("import_vale66").read_manifest(root / "Vehicles")
    for model, car in cars.items():
        pieces = [parts[f"{model}_{part}"] for part in wheels.PARTS]
        if (sum(piece["triangles"] for piece in pieces) != car["triangles"]
                or {slot for piece in pieces for slot in piece["materials"]} != set(car["materials"])):
            raise ValueError(f"{model} does not match RunningGear. Use one complete project release.")
    stage = lane.helper("import_gannet67")
    return ([stage.STAGE, stage.INEZ, lane.CROSSING, lane.JUNE, *cars],
            list(wheels.MODELS), [road.MODEL, road.SIGNALS])


def main(directory=None, ue=None):
    """Return created and preserved mesh names. Lane logs the clips separately."""
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory is not None else HOME
    step = "source checks"
    try:
        lane, wheels, road = importers()
        expected = preflight(root, lane, wheels, road)
        created, skipped = [], []
        # Vale's material instances must exist before the wheel importer
        # attempts to bind the named slots on each chassis and wheel.
        for (step, module, folder), group in zip((
            ("shops, cast, voices and vehicles", lane, root),
            ("running gear", wheels, root / "RunningGear"),
            ("road and signals", road, root),
        ), expected):
            added, kept = module.main(folder, ue)
            if sorted([*added, *kept]) != sorted(group):
                raise RuntimeError(f"Unexpected list of meshes from {step}")
            created.extend(added)
            skipped.extend(kept)
        ue.log(f"{TAG}{len(created)} meshes created, {len(skipped)} preserved. "
               "See Pearl 68 in the Output Log for the two voice clips.")
        return created, skipped
    except Exception as exc:
        ue.log_error(f"{TAG}Failed during {step} in {root}. {exc} "
                     "Previously imported assets remain in place.")
        raise


if __name__ == "__main__":
    main()
