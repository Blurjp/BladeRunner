"""Use python -B import_road69_test.py [path/to/Boulevard]. No editor writes."""
import copy
import json
from pathlib import Path
import struct
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
import import_road69 as road

folder = road.HOME / "Boulevard"
if __name__ == "__main__" and len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
    folder = Path(sys.argv.pop(1)).resolve()
adapter = road.load_adapter()
signals = folder.parent / "Signals"
models = [road.MODEL] + ([road.SIGNALS] if signals.is_dir() else [])


def geometry():
    """Decode exporter-owned glTF accessor layouts in metres with UE axes."""
    blob = (folder / (road.MODEL + ".glb")).read_bytes()
    assert blob[:4] == b"glTF"
    length = struct.unpack_from("<I", blob, 12)[0]
    doc = json.loads(blob[20:20+length])
    binary = memoryview(blob)[28+length:]

    def values(n):
        attr = doc["accessors"][n]
        view = doc["bufferViews"][attr["bufferView"]]
        start = view.get("byteOffset", 0) + attr.get("byteOffset", 0)
        data = struct.Struct({5123: "<H", 5125: "<I", 5126: "<fff"}[attr["componentType"]])
        stride = view.get("byteStride", data.size)
        return [data.unpack_from(binary, start + stride*i) for i in range(attr["count"])]

    for node in doc["nodes"]:
        assert set(node) <= {"name", "mesh"}
        for prim in doc["meshes"][node["mesh"]]["primitives"]:
            attr = prim["attributes"]
            assert {"POSITION", "NORMAL", "TEXCOORD_0", "COLOR_0"} <= set(attr)
            pts = [(x, z, y) for x, y, z in values(attr["POSITION"])]
            ids = values(prim["indices"])
            for i in range(0, len(ids), 3):
                yield node["name"], [pts[j[0]] for j in ids[i:i+3]]


class TestBellRoad(unittest.TestCase):
    def test_drive_and_walk_clearance(self):
        info = road.read_manifest(folder)
        decks = set()
        count = 0
        for part, pts in geometry():
            count += 1
            x, y, z = zip(*pts)
            if part == "Road_BR_Asphalt":
                self.assertTrue(all(abs(v+.14) < .001 for v in z))
                decks.update(round(v) for v in x)
            if max(z) <= .026 or min(z) >= 2.99:
                continue
            if min(x) >= 104 or max(x) <= -104 or min(y) >= -.60 or max(y) <= -24.40:
                continue
            self.fail(f"{part} obstructs public space near {pts[0]}")
        self.assertEqual(count, info["triangles"])
        self.assertEqual(decks, {s*x for s in (-1, 1) for x in range(5, 106, 20)})

    def test_slot_order_and_handedness(self):
        info = road.read_manifest(folder)
        slots = [SimpleNamespace(get_editor_property=lambda key, label=k: label.lower())
                 for k in reversed(info["materials"])]
        lo, hi = info["bounds_m"]
        box = SimpleNamespace(min=SimpleNamespace(x=lo[0]*100, y=-hi[1]*100, z=lo[2]*100),
                              max=SimpleNamespace(x=hi[0]*100, y=-lo[1]*100, z=hi[2]*100))
        obj = SimpleNamespace(get_editor_property=lambda key: slots, get_name=lambda: road.MODEL,
                              get_bounding_box=lambda: box)
        self.assertEqual(adapter.match_slots(obj, info), list(reversed(info["materials"])))
        box.min.y, box.max.y = -box.max.y, -box.min.y
        with self.assertRaisesRegex(RuntimeError, "orientation"):
            adapter.match_slots(obj, info)

    def test_main_and_collision_skip(self):
        ue = Mock()
        with patch.object(road, "load_adapter", return_value=adapter):
            with patch.object(adapter, "install", return_value=True) as install:
                self.assertEqual(road.main(folder.parent, ue), (models, []))
                self.assertEqual([call.args[3] for call in install.call_args_list], models)
            ue.EditorAssetLibrary.does_asset_exist.side_effect = lambda p: p.endswith(("T_Bell_02", "T_Signals_01"))
            self.assertEqual(road.main(folder.parent, ue), ([], models))
            ue.EditorAssetLibrary.save_loaded_asset.assert_not_called()
            ue.AssetToolsHelpers.get_asset_tools.return_value.import_asset_tasks.assert_not_called()

    @unittest.skipUnless(signals.is_dir(), "Optional signal set absent")
    def test_signal_layout_and_independent_collision(self):
        info = road.read_signals(signals)
        self.assertEqual(set(info["sources"]), {"EastSteps", "WestPier"})
        ue = Mock()
        with patch.object(road, "load_adapter", return_value=adapter), \
                patch.object(adapter, "install", side_effect=[False, True]):
            self.assertEqual(road.main(folder.parent, ue), ([road.SIGNALS], [road.MODEL]))
        info["materials"]["SG_Sign_01"]["texture"] = "../T_Signals_01.png"
        with patch.object(road.json, "loads", return_value={road.SIGNALS: info}), self.assertRaises(RuntimeError):
            road.read_signals(signals)

    def test_bad_stop_pivot_or_map(self):
        book = {road.MODEL: road.read_manifest(folder)}
        for field in ("stops", "three_origin_xyz", "texture"):
            data = copy.deepcopy(book)
            if field == "texture":
                data[road.MODEL]["materials"]["BR_Asphalt"]["texture"] = "../T_Bell_02.png"
            else:
                data[road.MODEL][field] = None
            with patch.object(road.json, "loads", return_value=data), self.assertRaises(RuntimeError):
                road.read_manifest(folder)


if __name__ == "__main__":
    unittest.main()
