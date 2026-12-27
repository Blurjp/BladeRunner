"""Synthetic input only. No files or hardware counters are opened by these tests."""
from contextlib import redirect_stdout, redirect_stderr
from decimal import Decimal
from io import StringIO
import json
from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase, main
from unittest.mock import patch

import frametime66 as ft


def sample(body, unit="ms"):
    return ft.summarize(ft.read_frames(StringIO("dt\n" + body), "dt", unit))


def cli(files, *args):
    out, err = StringIO(), StringIO()
    names = list(files)

    def stat(path):
        return SimpleNamespace(st_dev=1, st_ino=names.index(path.name)+1)

    def opened(path, *a, **kw):
        return StringIO(files[path.name])

    with patch.object(Path, "stat", stat), patch.object(Path, "open", opened), \
            redirect_stdout(out), redirect_stderr(err):
        try:
            code = ft.main(args)
        except SystemExit as exc:
            code = exc.code
    return code, out.getvalue(), err.getvalue()


class FrameAcceptance(TestCase):
    def test_ranks_and_reciprocal_means(self):
        data = sample("\n".join(str(i) for i in range(101, 0, -1)))
        m = data["metrics"]
        self.assertEqual((m["p50_ms"], m["p95_ms"], m["p99_ms"]), (51, 96, 100))
        self.assertEqual(m["low_1pct_frames"], 2)
        self.assertEqual(m["low_1pct_fps"], Decimal(2000) / 201)
        self.assertEqual(m["mean_fps"], Decimal(1000) / 51)
        self.assertEqual(data["locations"]["p99"]["line"], 3)
        self.assertEqual(sample("10\n40")["metrics"]["mean_fps"], 40)
        self.assertEqual(sample("10\n40")["metrics"]["p50_ms"], 10)
        self.assertEqual(sample("10\n40")["metrics"]["low_1pct_fps"], 25)

    def test_exact_boundaries_and_units(self):
        baseline = sample("33.329\n33.33\n49.999\n50\n")["metrics"]
        self.assertEqual(baseline["frames_ge_33_33ms"], 3)
        self.assertEqual(baseline["frames_ge_50ms"], 1)
        for unit, values in (("us", "33329\n33330\n49999\n50000"),
                             ("s", ".033329\n.03333\n.049999\n.05"),
                             ("ns", "33329000\n33330000\n49999000\n50000000")):
            self.assertEqual(sample(values, unit)["metrics"], baseline)

    def test_original_lines_elapsed_and_context(self):
        source = '\ufeffFrame,dt,Marker\r\n1,10,a\r\n\r\n2,51,"line\nbreak"\r\n3,50,"a,b"\r\n'
        source += 'Frame,dt,Marker\r\n[Metadata],Build,Local\r\n'
        result = ft.summarize(ft.read_frames(StringIO(source), "dt", "ms", ["Frame", "Marker"]))
        a, b = result["hitches"]
        self.assertEqual((a["frame"], a["line"], a["line_end"], a["start_ms"]), (2, 4, 5, 10))
        self.assertEqual(a["context"], {"Frame": "2", "Marker": "line\nbreak"})
        self.assertEqual((b["frame"], b["line"], b["line_end"], b["start_ms"]), (3, 6, 6, 61))
        self.assertEqual(b["context"]["Marker"], "a,b")
        self.assertIn("line 4-5", ft.location(a))

    def test_bad_durations_and_malformed_exports_fail_closed(self):
        for value in ["0", "-1", "NaN", "Infinity", "-inf", "1e99999999", "bad", '""', "5,7"]:
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "line 3"):
                sample("12\n" + value + "\n10")
        for data in ("", "9\ndt\n10", "9\n[Metadata],a\n20", '"unfinished'):
            with self.assertRaises(ValueError):
                sample(data)
        for header in ("DT", "dt,dt", "Other"):
            with self.assertRaisesRegex(ValueError, "header"):
                ft.read_frames(StringIO(header + "\n1"), "dt", "ms")

    def test_single_frame_is_included(self):
        result = sample("17")
        self.assertEqual(result["hitches"], [])
        self.assertEqual(result["metrics"]["low_1pct_frames"], 1)
        self.assertEqual(result["metrics"]["p99_ms"], 17)
        self.assertEqual(result["locations"]["worst"]["line"], 2)

    def test_independent_runs_and_explicit_cold_gates(self):
        files = {"cold.csv": "dt,id\n80,c\n", "a.csv": "dt,id\n10,a\n", "b.csv": "dt,id\n51,b\n"}
        flags = ["--cold", "cold.csv", "--warm", "a.csv", "--column", "dt",
                 "--unit", "ms", "--max-50", "0", "--json", "--context", "id"]
        status, out, err = cli(files, *flags)
        self.assertEqual((status, err), (0, ""))
        data = json.loads(out)["runs"]
        self.assertEqual([r["status"] for r in data], ["MEASURED", "PASS"])
        self.assertEqual(data[0]["hitches"][0]["context"]["id"], "c")
        self.assertEqual(cli(files, *flags, "--gate-cold")[0], 1)
        status, out, err = cli(files, *flags, "--warm", "b.csv")
        self.assertEqual(status, 1)
        self.assertEqual([r["status"] for r in json.loads(out)["runs"]], ["MEASURED", "PASS", "FAIL"])
        self.assertEqual(cli(files, *flags, "--warm", "cold.csv")[0], 2)

    def test_unrounded_limits_and_cli_contract(self):
        files = {"x": "dt\n16.6701\n"}
        args = ["--warm", "x", "--column", "dt", "--unit", "ms"]
        self.assertEqual(cli(files, *args, "--max-p95-ms", "16.67")[0], 1)
        self.assertEqual(cli(files, *args, "--max-p95-ms", "16.6701")[0], 0)
        self.assertEqual(cli(files, *args, "--max-33", "-1")[0], 2)
        self.assertEqual(cli(files, *args, "--min-fps", "60")[0], 1)
        self.assertEqual(cli(files, *args, "--min-low", "60")[0], 1)
        self.assertEqual(cli(files, *args, "--min-seconds", "90")[0], 1)
        self.assertEqual(cli(files, *args[:-2])[0], 2)
        self.assertEqual(cli(files, "--warm", "x", "--unit", "ms")[0], 2)
        self.assertEqual(cli(files, "--cold", "x", *args[2:], "--max-50", "0")[0], 2)


if __name__ == "__main__":
    main()
