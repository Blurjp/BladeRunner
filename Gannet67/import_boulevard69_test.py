"""Offline checks of the combined import using actual FBX, PNG and WAV sources.

Run python -B import_boulevard69_test.py in the extracted project.
For split export roots, pass --scratch /tmp. No assets are written.
"""
from argparse import ArgumentParser
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock, patch

import import_boulevard69 as entry


parser = ArgumentParser(add_help=False)
source = parser.add_mutually_exclusive_group()
source.add_argument("--root", type=Path, default=entry.HOME)
source.add_argument("--scratch", type=Path)
options, rest = parser.parse_known_args()
lane, wheels, road = entry.importers()
lane_meshes = ["SM_Gannet_Bakery", "SM_Inez_Ward", "SM_Pearl_Crossing", "SM_June_Blake",
               "SM_Vale_Cinder", "SM_Vale_Meridian", "SM_Vale_Patrol"]
all_meshes = [*lane_meshes, *wheels.MODELS, road.MODEL, road.SIGNALS]


class Sources:
    """Read only, with no copies or changes to the original export trees."""
    def __init__(self, missing=None):
        self.missing = missing

    def resolve(self):
        return self

    def __truediv__(self, key):
        if key == self.missing:
            return options.root / "_deliberately_missing_folder_"
        if options.scratch is None:
            return options.root / key
        subdir = {"Stage": "Arcade67", "Inez": "Arcade67", "Vehicles": "Vale66",
                  "June": "June68", "Crossing": "Lane68", "Lesson": "Lane68",
                  "Boulevard": "Road69", "Signals": "Road69", "RunningGear": "Vale69"}[key]
        return options.scratch / subdir / key


def run_import(ue, root):
    # Directory dispatch differs only for the split development exports.
    def path(value):
        return value if isinstance(value, Sources) else Path(value)

    with patch.object(entry, "Path", path), patch.object(lane, "Path", path), \
            patch.object(road, "Path", path), \
            patch.object(entry, "importers", return_value=(lane, wheels, road)):
        return entry.main(root, ue)


class CombinedImport(unittest.TestCase):
    def test_receipts_and_dependency_order(self):
        ue, root, order = Mock(), Sources(), []

        def record(method, expected_path, added, skipped):
            def run(folder, api):
                self.assertEqual(folder, expected_path)
                self.assertIs(api, ue)
                order.append(method)
                return added, skipped
            return run

        with patch.object(lane, "main", record("lane", root, lane_meshes[1:], lane_meshes[:1])), \
                patch.object(wheels, "main", record("rig", root / "RunningGear", list(wheels.MODELS), [])), \
                patch.object(road, "main", record("road", root, [road.SIGNALS], [road.MODEL])):
            added, skipped = run_import(ue, root)
        self.assertEqual(order, ["lane", "rig", "road"])
        self.assertEqual(added, [*lane_meshes[1:], *wheels.MODELS, road.SIGNALS])
        self.assertEqual(skipped, [lane_meshes[0], road.MODEL])
        self.assertEqual(len(set(added + skipped)), 24)

    def test_two_complete_repeats_find_existing_meshes_and_both_recordings(self):
        ue, root = Mock(), Sources()
        library = ue.EditorAssetLibrary
        library.does_asset_exist.return_value = True
        for _ in range(2):
            self.assertEqual(run_import(ue, root), ([], all_meshes))
        paths = [c.args[0] for c in library.does_asset_exist.call_args_list]
        for label in ("SC_Perry", "SC_June"):
            self.assertEqual(paths.count("/Game/Ebb/Gannet67/" + label), 2)
        library.make_directory.assert_not_called()
        library.save_loaded_asset.assert_not_called()
        library.delete_asset.assert_not_called()
        tools = ue.AssetToolsHelpers.get_asset_tools.return_value
        tools.create_asset.assert_not_called()
        tools.import_asset_tasks.assert_not_called()

    def test_every_folder_required_including_june_voices_and_signals(self):
        ue = Mock()
        with patch.object(lane, "main") as install:
            for key in entry.FOLDERS:
                with self.subTest(folder=key), self.assertRaisesRegex(FileNotFoundError, key):
                    run_import(ue, Sources(key))
            install.assert_not_called()
        ue.AssetToolsHelpers.get_asset_tools.assert_not_called()

    def test_late_asset_errors_abort_before_first_install(self):
        for module, method in ((road, "read_signals"), (road, "read_manifest"),
                               (wheels, "read_manifest")):
            with self.subTest(module=module.__name__, method=method):
                ue = Mock()
                with patch.object(module, method, side_effect=ValueError("Bad export")), \
                        patch.object(lane, "main") as install, self.assertRaisesRegex(ValueError, "Bad export"):
                    run_import(ue, Sources())
                install.assert_not_called()
                ue.log_error.assert_called_once()
        with patch.object(lane, "voice_sources", side_effect=ValueError("Truncated wave")):
            ue = Mock()
            with self.assertRaisesRegex(ValueError, "Truncated wave"):
                run_import(ue, Sources())
            ue.AssetToolsHelpers.get_asset_tools.assert_not_called()

    def test_legacy_and_rolling_vehicle_sets_must_match(self):
        root = Sources()
        parts = wheels.read_manifest(root / "RunningGear")
        parts["SM_Vale_Cinder_FL"]["triangles"] += 1
        with patch.object(wheels, "read_manifest", return_value=parts), patch.object(lane, "main") as install, \
                self.assertRaisesRegex(ValueError, "SM_Vale_Cinder"):
            run_import(Mock(), root)
        install.assert_not_called()

    def test_incomplete_receipt_or_import_error_stops_following_stage(self):
        for bad in (False, True):
            ue = Mock()
            with patch.object(lane, "main", return_value=(lane_meshes, [])), \
                    patch.object(wheels, "main", return_value=(list(wheels.MODELS[:-1]), []),
                                 side_effect=RuntimeError("Slot error") if bad else None), \
                    patch.object(road, "main") as street:
                with self.assertRaisesRegex(RuntimeError, "Slot error" if bad else "Unexpected list"):
                    run_import(ue, Sources())
            street.assert_not_called()
            self.assertIn("running gear", ue.log_error.call_args.args[0])
            ue.EditorAssetLibrary.delete_asset.assert_not_called()


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]] + rest)
