"""Test the Pearl importer offline with actual source assets and no editor.

Run python -B import_lane68_test.py in a complete project. For independent
export directories, provide --root <lane> --arcade <arcade> --vale <vehicles-root> --june <june-root>.
"""
from argparse import ArgumentParser
from pathlib import Path
from types import SimpleNamespace
from io import BytesIO
import json
import wave
import sys
import unittest
from unittest.mock import Mock, patch

import import_lane68 as lane

parser = ArgumentParser(add_help=False)
for key in ("root", "arcade", "vale", "june"):
    parser.add_argument("--" + key, type=Path)
opts, rest = parser.parse_known_args()
base = opts.root or lane.HOME
crossing = base / "Crossing"
stage = lane.helper("import_gannet67")
cars = lane.helper("import_vale66")
june = lane.june_adapter()
june_dir = (opts.june or base) / "June"
actors = [lane.JUNE] if june_dir.is_dir() else []


class Sources:
    """Route names to the three export roots without copying or rewriting files."""

    def resolve(self):
        return self

    def __truediv__(self, name):
        if name in ("Stage", "Inez"):
            return (opts.arcade or base) / name
        if name == "June":
            return june_dir
        if name == "Vehicles":
            return (opts.vale or base) / name
        return base / name


def load(ue):
    modules = {"import_gannet67": stage, "import_vale66": cars}
    with patch.object(lane, "Path", return_value=Sources()), patch.object(lane, "helper", modules.get), \
            patch.object(lane, "june_adapter", return_value=june):
        return lane.main("sources", ue)


class TestLane(unittest.TestCase):
    def test_threshold_and_painted_slot_mapping(self):
        info = lane.crossing_info(crossing, stage)
        slots = [SimpleNamespace(get_editor_property=lambda k, name=key: name.lower())
                 for key in reversed(info["materials"])]
        bounds = SimpleNamespace(min=SimpleNamespace(x=-500, y=-3100, z=-33.85),
                                 max=SimpleNamespace(x=500, y=-350, z=893.5))
        mesh = SimpleNamespace(get_bounding_box=lambda: bounds, get_name=lambda: lane.CROSSING,
                               get_editor_property=lambda key: slots)
        self.assertEqual(stage.match_slots(mesh, info), list(reversed(info["materials"])))
        self.assertGreater(info["sources"]["Crossing"], 650)
        self.assertTrue(any(spec["texture"] for spec in info["materials"].values()))
        bounds.max.y = 350
        with self.assertRaisesRegex(RuntimeError, "orientation"):
            stage.match_slots(mesh, info)

    def test_occupied_models_are_not_reimported(self):
        ue = Mock()
        ue.EditorAssetLibrary.does_asset_exist.return_value = True
        created, skipped = load(ue)
        self.assertFalse(created)
        self.assertEqual(skipped, [stage.STAGE, stage.INEZ, lane.CROSSING, *actors, *cars.MODELS])
        ue.EditorAssetLibrary.save_loaded_asset.assert_not_called()
        ue.AssetToolsHelpers.get_asset_tools.return_value.import_asset_tasks.assert_not_called()

    def test_all_sources_validated_before_installation(self):
        ue = Mock()
        with patch.object(stage, "install", return_value=True) as install, \
                patch.object(june, "install", return_value=True) as actor_install, \
                patch.object(cars, "main", return_value=(list(cars.MODELS), [])):
            added, skipped = load(ue)
            self.assertEqual(added, [stage.STAGE, stage.INEZ, lane.CROSSING, *actors, *cars.MODELS])
            self.assertEqual(skipped, [])
            self.assertEqual(actor_install.call_count, len(actors))
            self.assertEqual([args.args[3] for args in install.call_args_list], added[:3])
        with patch.object(stage, "install") as install, \
                patch.object(cars, "read_manifest", side_effect=OSError("Incomplete vehicles")), \
                self.assertRaisesRegex(OSError, "Incomplete vehicles"):
            load(ue)
        install.assert_not_called()
        ue.log_error.assert_called_once()

    def test_recording_preflight(self):
        lesson = base / "Lesson"
        clips = lane.voice_sources(lesson)
        self.assertEqual([p.stem for p in clips], list(lane.VOICES) if lesson.exists() else [])
        with patch.object(Path, "exists", return_value=False):
            self.assertEqual(lane.voice_sources(lesson), ())

        def sample(rate=32000, channels=1, width=2):
            stream = BytesIO()
            with wave.open(stream, "wb") as writer:
                writer.setnchannels(channels)
                writer.setsampwidth(width)
                writer.setframerate(rate)
                writer.writeframes(bytes(80 * channels * width))
            return stream.getvalue()

        for bad in (sample(rate=48000), sample(channels=2), sample(width=1), sample()[:-1],
                    b"broken", FileNotFoundError("missing")):
            invalid = bad if isinstance(bad, Exception) else BytesIO(bad)
            with patch.object(Path, "exists", return_value=True), \
                    patch.object(Path, "open", side_effect=[BytesIO(sample()), invalid]), \
                    self.assertRaisesRegex(ValueError, "SC_June.wav"):
                lane.voice_sources(lesson)

    def test_incomplete_recordings_abort_before_mesh_import(self):
        ue = Mock()
        with patch.object(lane, "voice_sources", side_effect=ValueError("SC_June.wav")), \
                patch.object(stage, "install") as install, self.assertRaisesRegex(ValueError, "SC_June"):
            load(ue)
        install.assert_not_called()
        ue.AssetToolsHelpers.get_asset_tools.assert_not_called()

    def test_recording_paths_and_repeat_import(self):
        class SoundWave:
            def __init__(self, folder, name):
                self.full_name = folder + "/" + name + "." + name

            def get_path_name(self):
                return self.full_name

        class Job:
            def set_editor_property(self, key, value):
                setattr(self, key, value)

            def get_objects(self):
                return self.results

        clips = tuple(base / "Lesson" / (k + ".wav") for k in lane.VOICES)
        ue, tools = Mock(), Mock()
        ue.SoundWave, ue.AssetImportTask = SoundWave, Job
        paths = set()
        ue.EditorAssetLibrary.does_asset_exist.side_effect = paths.__contains__

        def record(tasks):
            for task in tasks:
                self.assertFalse(task.replace_existing or task.replace_existing_settings or task.save)
                self.assertEqual(task.destination_path, stage.DEST)
                path = task.destination_path + "/" + task.destination_name
                self.assertNotIn(path, paths)
                paths.add(path)
                task.results = [SoundWave(task.destination_path, task.destination_name)]

        tools.import_asset_tasks.side_effect = record
        lane.install_voices(ue, tools, stage, clips)
        self.assertEqual(paths, {stage.DEST + "/SC_June", stage.DEST + "/SC_Perry"})
        ue.log.assert_called_with("Pearl 68 | Voice clips | 2 created | 0 skipped")
        lane.install_voices(ue, tools, stage, clips)
        ue.log.assert_called_with("Pearl 68 | Voice clips | 0 created | 2 skipped")
        self.assertEqual(ue.EditorAssetLibrary.save_loaded_asset.call_count, 2)
        paths.remove(stage.DEST + "/SC_Perry")
        lane.install_voices(ue, tools, stage, clips)
        ue.log.assert_called_with("Pearl 68 | Voice clips | 1 created | 1 skipped")
        self.assertEqual(ue.EditorAssetLibrary.save_loaded_asset.call_count, 3)

    def test_actor_layout_is_isolated(self):
        self.assertEqual(stage.INEZ, "SM_Inez_Ward")
        self.assertEqual(june.INEZ, "SM_June_Blake")
        self.assertNotIn(lane.JUNE, stage.LAYOUT)
        if actors:
            info = june.read_manifest(june_dir, lane.JUNE)
            self.assertEqual(info["three_origin_xyz"], [0, 0, 0])
            self.assertTrue(all(k.startswith("JB_") for k in info["materials"]))

    def test_shell_only_and_unsafe_texture_rejected(self):
        for variant in ["shell", "texture"]:
            doc = json.loads((crossing / "manifest.json").read_text(encoding="utf-8"))
            info = doc[lane.CROSSING]
            if variant == "shell":
                info["sources"].pop("Pearl")
            else:
                next(iter(info["materials"].values()))["texture"] = "../T_Pearl_01.png"
            with patch.object(lane.json, "loads", return_value=doc), self.assertRaises(RuntimeError):
                lane.crossing_info(crossing, stage)


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0], *rest])
