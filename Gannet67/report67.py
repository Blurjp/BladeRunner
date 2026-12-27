"""Check a Gannet walkthrough with Python 3.10+.

  py -3 report67.py
  py -3 report67.py "Saved/GannetPass/run-id"
  py -3 report67.py --top 8
  py -3 report67.py --json

With no path, read the newest directory under Saved/GannetPass next to
this script. An unfinished run is reported even if an older one is complete.
For a specific run, pass the directory containing first.csv, repeat1.csv
and repeat2.csv. Each pass should last 30 seconds, with a minimum of 29.

FrameTime measures milliseconds per real game tick. Station identifies the
camera stop and Elapsed gives seconds into that pass. These measurements
include the whole tick and cannot isolate GPU time. The first traversal is
a reference within the same session. No restart occurs between passes.

Both repeats must independently average at least 60 FPS, with p95 <= 16.7 ms,
p99 <= 25 ms and zero ticks at or above 50 ms. All samples count.
Exit code 0 means both repeats passed, 1 means a performance target was missed,
and 2 means missing, incomplete or invalid input.
"""
import argparse
from decimal import Decimal, InvalidOperation
import importlib.util
import json
from pathlib import Path
import sys

HOME = Path(__file__).resolve().parent
CAPTURES = HOME / "Saved" / "GannetPass"
PASSES = ("first", "repeat1", "repeat2")
MIN_SECONDS = Decimal("29")
TARGET = {"min_fps": Decimal("60"), "max_p95_ms": Decimal("16.7"),
          "max_p99_ms": Decimal("25"), "max_50": 0}


def frame_tools():
    # Use the bundled helper first. The source tree keeps it one level up.
    for path in (HOME / "frametime66.py", HOME.parent / "frametime66.py"):
        if path.is_file():
            spec = importlib.util.spec_from_file_location("frametime66", path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            return module
    raise FileNotFoundError("Keep frametime66.py beside report67.py or one directory above.")


def latest(base):
    if base.is_dir():
        folders = [p for p in base.iterdir() if p.is_dir()]
        if folders:
            return max(folders, key=lambda p: (p.stat().st_mtime_ns, p.name))
    raise ValueError(f"No captures found in {base}. Run the Gannet walkthrough first.")


def pass_files(folder):
    if not folder.is_dir():
        raise ValueError(f"No capture directory at {folder}")
    paths = [folder / (name + ".csv") for name in PASSES]
    missing = [p.name for p in paths if not p.is_file()]
    if missing:
        raise ValueError(f"Incomplete capture in {folder}. Missing {', '.join(missing)}. "
                         "Wait for all three passes to finish or choose another capture directory.")
    seen = set()
    for path in paths:
        st = path.stat()
        key = (st.st_dev, st.st_ino) if st.st_ino else path.resolve()
        if key in seen:
            raise ValueError(f"Duplicate file {path}. Each pass requires a separate recording.")
        seen.add(key)
    return paths


def analyse(ft, path):
    try:
        with path.open("r", encoding="utf-8-sig", newline="") as f:
            frames = ft.read_frames(f, "FrameTime", "ms", ("Station", "Elapsed"))
        previous = Decimal(0)
        for record in frames:
            context = record["context"]
            station = context["Station"].strip()
            if not station or not station.isascii() or not station.isprintable():
                raise ValueError(f"line {record['line']} needs a Station")
            try:
                elapsed = Decimal(context["Elapsed"])
            except InvalidOperation:
                elapsed = Decimal("NaN")
            if not elapsed.is_finite() or elapsed < previous:
                raise ValueError(f"line {record['line']} has invalid or decreasing Elapsed seconds")
            previous = elapsed
        report = ft.summarize(frames)
        duration = report["metrics"]["seconds"]
        if duration < MIN_SECONDS:
            raise ValueError(f"incomplete pass of {duration:.3f} s, expected at least {MIN_SECONDS} s")
    except ValueError as exc:
        raise ValueError(f"{path}: {exc}") from exc
    limits = {} if path.stem == "first" else TARGET
    failures = ft.check(report["metrics"], limits)
    status = ("FAIL" if failures else "PASS") if limits else "MEASURED"
    return {"phase": path.stem, "file": str(path), "column": "FrameTime", "unit": "ms",
            "limits": limits, "status": status, "failures": failures, **report}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("directory", nargs="?", type=Path, help="Specific directory of three CSV files")
    parser.add_argument("--top", type=int, default=5, help="Number of longest hitches to show per pass")
    parser.add_argument("--json", action="store_true", help="Include every hitch in machine-readable output")
    args = parser.parse_args(argv)
    if args.top < 0:
        parser.error("--top must be zero or greater")
    try:
        folder = args.directory if args.directory is not None else latest(CAPTURES)
        paths = pass_files(folder)
        ft = frame_tools()
        reports = [analyse(ft, path) for path in paths]
    except (OSError, ValueError) as exc:
        print(f"Gannet report unavailable. {exc}", file=sys.stderr)
        return 2
    failed = [r["phase"] for r in reports if r["status"] == "FAIL"]
    result = "FAIL" if failed else "PASS"
    if args.json:
        print(json.dumps({"capture": str(folder), "measurement": "game tick", "elapsed_unit": "s",
                          "min_seconds": MIN_SECONDS, "status": result, "runs": reports},
                         indent=2, default=float, allow_nan=False))
    else:
        print(f"Gannet walkthrough | {folder}")
        print("Each row measures time between game ticks in ms. GPU time is not measured separately.")
        print("Station identifies the camera stop. Elapsed is in seconds from the start of each pass.")
        print("First traversal for reference. Both repeats must independently meet all four targets.")
        print("Mean >= 60 FPS | p95 <= 16.7 ms | p99 <= 25 ms | zero ticks >= 50 ms")
        for report in reports:
            print()
            ft.render(report, args.top)
        print()
        print("FAIL | Review " + ", ".join(failed) if failed else "PASS | Both repeats met all targets.")
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
