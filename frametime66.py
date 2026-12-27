"""Offline frame-time acceptance checks, Python 3.10+ standard library only.

Each input must contain one frame duration per row. No sampling, averaging
between runs, outlier removal or automatic warm-up trimming is performed.
"""
import argparse
import csv
from decimal import Decimal, InvalidOperation
import json
from pathlib import Path
import sys

UNITS = {"s": Decimal("1000"), "ms": Decimal("1"), "us": Decimal(".001"), "ns": Decimal(".000001")}
SHORT, LONG = Decimal("33.33"), Decimal("50")
LIMITS = {
    "min_seconds": ("seconds", ">="),
    "min_fps": ("mean_fps", ">="),
    "min_low": ("low_1pct_fps", ">="),
    "max_p95_ms": ("p95_ms", "<="),
    "max_p99_ms": ("p99_ms", "<="),
    "max_33": ("frames_ge_33_33ms", "<="),
    "max_50": ("frames_ge_50ms", "<="),
}


def positive(value):
    try:
        d = Decimal(value)
    except InvalidOperation:
        raise ValueError(f"invalid number {value!r}") from None
    if not d.is_finite() or d <= 0 or not -100 <= d.adjusted() <= 100:
        raise ValueError(f"expected a finite positive duration or limit, got {value!r}")
    return d


def count(value):
    n = int(value)
    if n < 0:
        raise ValueError("negative count")
    return n


def read_frames(stream, column, unit, context=()):
    """Record one-based physical source lines, even across quoted newlines."""
    reader = csv.reader(stream, strict=True)
    try:
        raw = next(reader, [])
        names = [cell.strip().lstrip("\ufeff") for cell in raw]
        wanted = [column, *context]
        for label in wanted:
            if not label or names.count(label) != 1:
                raise ValueError(f"line 1 needs exactly one header named {label!r}")
        index = names.index(column)
        extra = [(label, names.index(label)) for label in context]
        samples, elapsed, footer = [], Decimal(0), False
        while True:
            line = reader.line_num + 1
            row = next(reader, None)
            if row is None:
                break
            if not row:
                continue
            # Some profiler exports end with metadata and a repeated header.
            # Never combine a second capture with the first.
            if row == names or row == raw or row[0].strip().casefold() == "[metadata]":
                footer = True
                continue
            if footer:
                raise ValueError(f"line {line} contains data after footer or duplicate header")
            if len(row) != len(names):
                raise ValueError(f"line {line} has {len(row)} fields, expected {len(names)}")
            try:
                duration = positive(row[index].strip()) * UNITS[unit]
            except ValueError as err:
                raise ValueError(f"line {line}, {column}: {err}") from None
            samples.append({
                "frame": len(samples) + 1, "line": line, "line_end": reader.line_num,
                "start_ms": elapsed, "ms": duration, "raw": row[index],
                "context": {k: row[i] for k, i in extra},
            })
            elapsed += duration
    except csv.Error as err:
        raise ValueError(f"line {reader.line_num}: {err}") from None
    if not samples:
        raise ValueError("no frame durations")
    return samples


def summarize(samples):
    """Nearest ranks use integer ceiling. Percentile ties follow file order."""
    if not samples:
        raise ValueError("no frame durations")
    ranked = sorted(samples, key=lambda s: s["ms"])
    n = len(samples)
    duration = samples[-1]["start_ms"] + samples[-1]["ms"]
    k = (n + 99) // 100
    slow = sum(s["ms"] for s in ranked[-k:])
    locations = {f"p{p}": ranked[(n * p + 99) // 100 - 1] for p in (50, 95, 99)}
    locations["worst"] = max(samples, key=lambda s: s["ms"])
    hitches = [s for s in samples if s["ms"] >= SHORT]
    metrics = {
        "frames": n, "seconds": duration / 1000, "mean_fps": 1000 * n / duration,
        "low_1pct_frames": k, "low_1pct_fps": 1000 * k / slow,
        **{key + "_ms": sample["ms"] for key, sample in locations.items()},
        "frames_ge_33_33ms": len(hitches),
        "frames_ge_50ms": sum(s["ms"] >= LONG for s in hitches),
    }
    return {"metrics": metrics, "locations": locations, "hitches": hitches}


def check(metrics, limits):
    failures = []
    for name, limit in limits.items():
        field, op = LIMITS[name]
        value = metrics[field]
        if not (value >= limit if op == ">=" else value <= limit):
            failures.append(f"{field} = {value}, required {op} {limit}")
    return failures


def analyse(path, phase, options, limits):
    try:
        with path.open("r", encoding="utf-8-sig", newline="") as stream:
            report = summarize(read_frames(stream, options.column, options.unit, options.context))
    except (OSError, ValueError) as err:
        raise ValueError(f"{path}: {err}") from err
    active = limits if phase == "warm" or options.gate_cold else {}
    failures = check(report["metrics"], active)
    status = ("FAIL" if failures else "PASS") if active else "MEASURED"
    return {"phase": phase, "file": str(path), "column": options.column, "unit": options.unit,
            "status": status, "limits": active, "failures": failures, **report}


def location(row):
    lines = str(row["line"])
    if row["line_end"] != row["line"]:
        lines += "-" + str(row["line_end"])
    fields = " " + json.dumps(row["context"], ensure_ascii=True) if row["context"] else ""
    return (f"line {lines}, frame {row['frame']}, start {row['start_ms']} ms, "
            f"{row['ms']} ms{fields}")


def render(result, top):
    m = result["metrics"]
    print(f"{result['phase'].upper()} | {result['file']} | {result['status']}")
    print(f"  {m['frames']} frames in {m['seconds']:.3f} s | mean {m['mean_fps']:.2f} FPS"
          f" | 1% low {m['low_1pct_fps']:.2f} FPS ({m['low_1pct_frames']} slowest)")
    print("  " + " | ".join(f"{k} {m[k + '_ms']:.3f} ms" for k in ("p50", "p95", "p99")))
    print(f"  >=33.33 ms {m['frames_ge_33_33ms']} frames | >=50 ms {m['frames_ge_50ms']} frames")
    print("  Worst " + location(result["locations"]["worst"]))
    for fail in result["failures"]:
        print("  Missed " + fail)
    if top:
        ordered = sorted(result["hitches"], key=lambda x: -x["ms"])
        for row in ordered[:top]:
            print("  Hitch " + location(row))
        if len(ordered) > top:
            print(f"  {len(ordered) - top} more. Use --json for every hitch in capture order.")


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cold", action="append", type=Path, default=[], help="First traversal CSV, repeatable")
    p.add_argument("--warm", action="append", type=Path, default=[], help="Repeat traversal CSV, repeatable")
    p.add_argument("--column", required=True, help="Exact frame-duration header, case sensitive")
    p.add_argument("--unit", choices=UNITS, required=True, help="Unit of that column in every input")
    p.add_argument("--context", action="append", default=[], help="Include an exact source header in row details")
    p.add_argument("--top", type=count, default=5, help="Longest hitches shown per text report")
    p.add_argument("--json", action="store_true", help="Return full machine-readable results on stdout")
    p.add_argument("--gate-cold", action="store_true", help="Also apply limits independently to cold runs")
    for name, (field, op) in LIMITS.items():
        kind = count if field.startswith("frames_") else positive
        p.add_argument("--" + name.replace("_", "-"), type=kind, help=f"Require {field} {op} limit")
    args = p.parse_args(argv)
    limits = {key: vars(args)[key] for key in LIMITS if vars(args)[key] is not None}
    if not args.cold and not args.warm:
        p.error("supply at least one --cold or --warm CSV")
    if limits and not (args.warm or args.gate_cold):
        p.error("cold-only acceptance checks require --gate-cold")
    if len(set(args.context)) != len(args.context) or args.column in args.context:
        p.error("supply distinct context columns different from the duration column")
    seen, results = set(), []
    try:
        for phase in ("cold", "warm"):
            for path in getattr(args, phase):
                stat = path.stat()
                key = (stat.st_dev, stat.st_ino) if stat.st_ino else path.resolve()
                if key in seen:
                    p.error(f"the same capture was supplied twice: {path}")
                seen.add(key)
                results.append(analyse(path, phase, args, limits))
    except (OSError, ValueError) as err:
        p.error(str(err))
    if args.json:
        print(json.dumps({"runs": results}, indent=2, default=float, allow_nan=False))
    else:
        for result in results:
            render(result, args.top)
    return int(any(r["status"] == "FAIL" for r in results))


if __name__ == "__main__":
    sys.exit(main())
