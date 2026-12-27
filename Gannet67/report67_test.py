"""Synthetic pass files in memory. No game or device data is recorded."""
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import report67 as report


def data(times):
    rows = ["\ufeffFrameTime,Station,Elapsed"]
    elapsed = 0
    for ms in times:
        rows.append(f"{ms},Oven,{elapsed / 1000:.6f}")
        elapsed += ms
    return "\r\n".join(rows)


OK = data([16] * 1875)
FIRST = data([100] + [20] * 1495)
OLD, NEW = Path("runs/z"), Path("runs/a")
TOOLS = report.frame_tools()


def cli(changes=None, *args):
    files = {folder / (tag + ".csv"): FIRST if tag == "first" else OK
             for folder in [OLD, NEW] for tag in report.PASSES}
    files.update({NEW / key: value for key, value in (changes or {}).items()})
    out, err = StringIO(), StringIO()

    def stat(path):
        return SimpleNamespace(st_mtime_ns=20 if path == NEW else 10, st_dev=1,
                               st_ino=0 if path in (OLD, NEW) else list(files).index(path) + 1)

    with patch.object(report, "frame_tools", return_value=TOOLS), \
            patch.object(Path, "is_dir", lambda p: p in (OLD, NEW, report.CAPTURES)), \
            patch.object(Path, "iterdir", lambda p: iter((NEW, OLD))), \
            patch.object(Path, "stat", stat), \
            patch.object(Path, "is_file", lambda p: files.get(p) is not None), \
            patch.object(Path, "open", lambda p, *a, **kw: StringIO(files[p])), \
            redirect_stdout(out), redirect_stderr(err):
        code = report.main(args)
    return code, out.getvalue(), err.getvalue()


class Walkthrough(unittest.TestCase):
    def test_latest_directory_and_first_pass_is_reference(self):
        code, out, err = cli()
        self.assertEqual((code, err), (0, ""))
        self.assertIn(str(NEW), out)
        self.assertIn("MEASURED", out)
        self.assertIn("PASS | Both repeats", out)
        self.assertIn('"Station": "Oven"', out)
        self.assertIn('"Elapsed": "0.000000"', out)

    def test_missing_newest_does_not_fall_back(self):
        broken = {"repeat2.csv": None}
        code, out, err = cli(broken)
        self.assertEqual((code, out), (2, ""))
        self.assertIn("repeat2.csv", err)
        self.assertEqual(cli(broken, str(OLD))[0], 0)

    def test_exact_fifty_and_context(self):
        slow = data([15, 50] + [16] * 1871)
        code, out, err = cli({"repeat2.csv": slow}, "--json")
        self.assertEqual((code, err), (1, ""))
        info = json.loads(out)
        self.assertEqual([r["status"] for r in info["runs"]], ["MEASURED", "PASS", "FAIL"])
        self.assertEqual(info["runs"][2]["hitches"][0]["context"]["Elapsed"], "0.015000")
        self.assertEqual(info["runs"][2]["metrics"]["frames_ge_50ms"], 1)

    def test_individual_unrounded_targets(self):
        for times, key in [([16.67] * 1800, "mean_fps"),
                           ([16] * 1710 + [16.7001] * 100, "p95_ms"),
                           ([16] * 1800 + [25.001] * 20, "p99_ms")]:
            code, out, err = cli({"repeat1.csv": data(times)})
            self.assertEqual((code, err), (1, ""))
            self.assertIn("Missed " + key, out)
        self.assertEqual(cli({"repeat1.csv": data([16] * 1750 + [16.7] * 105 + [25] * 20)})[0], 0)

    def test_incomplete_or_invalid_pass(self):
        self.assertEqual(cli({"first.csv": data([20] * 1450)})[0], 0)
        for text in (data([20] * 1449), "", "FrameTime,Station\n16,Oven",
                     OK.replace("Oven", "", 1), OK.replace("0.032000", "-1", 1)):
            code, out, err = cli({"first.csv": text})
            self.assertEqual((code, out), (2, ""))
            self.assertIn("first.csv", err)


if __name__ == "__main__":
    unittest.main()
