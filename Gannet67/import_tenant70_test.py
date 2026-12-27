"""Check a complete kit with a mock editor, including old street rejection."""
from pathlib import Path
from unittest.mock import Mock, patch
from types import SimpleNamespace as NS
import unittest
import json
import wave
import tempfile
import import_tenant70 as tenant

class ImportTests(unittest.TestCase):
    def test_layout_and_clips(self):
        root=tenant.HOME
        folder=root/"Boulevard"
        street=json.loads((folder/"manifest.json").read_text())["SM_Bell_Road"]
        self.assertIs(street["east_steps_open"],True)
        room=json.loads((root/"Repair"/"manifest.json").read_text())["SM_East_Steps"]
        walls=(root/"Source"/"Gannet"/"Menu70.inl").read_text(encoding="utf8")
        for box in room["solids_cm"]:
            self.assertIn("{"+",".join(map(str,box))+"}",walls)
        self.assertEqual(len(tenant.dialogue(root)),8)

    def test_missing_or_stereo_take_fails(self):
        with tempfile.TemporaryDirectory() as td:
            sub=Path(td)/"Dialogue"
            sub.mkdir()
            with self.assertRaises(FileNotFoundError):
                tenant.dialogue(td)
            with wave.open(str(sub/"SC_Grace1.wav"),"w") as f:
                f.setnchannels(2)
                f.setsampwidth(2)
                f.setframerate(32000)
                f.writeframes(bytes(32000*6*4))
            with self.assertRaises(ValueError):
                tenant.dialogue(td)

    def test_closed_street_and_repeat_install(self):
        lane,road,front,shop=Mock(),Mock(),Mock(),Mock()
        road.MODEL="SM_Bell_Road"
        front.importers.return_value=(lane,None,road)
        front.main.side_effect=lambda root,ue:([road.MODEL],[])
        shop.DEST="/Game/Ebb/Steps70"
        shop.main.return_value=(["SM_East_Steps","SM_Grace_Palmer","SM_Anna_Palmer"],[])
        class Wave:
            pass
        assets=Mock()
        mesh=object()
        ue=NS(EditorAssetLibrary=assets,AssetToolsHelpers=Mock(),SoundWave=Wave,log=Mock())
        assets.does_asset_exist.return_value=True
        assets.get_metadata_tag.return_value=""
        assets.load_asset.side_effect=lambda n:mesh if n==tenant.ROAD else Wave()
        with patch.object(tenant,"load",side_effect=lambda n:shop if n=="import_steps70" else front):
            road.read_manifest.return_value={}
            with self.assertRaises(ValueError):
                tenant.main(ue=ue)
            road.read_manifest.return_value={"east_steps_open":True}
            with self.assertRaises(RuntimeError):
                tenant.main(ue=ue)
            front.main.assert_not_called()
            assets.does_asset_exist.return_value=False
            created,kept=tenant.main(ue=ue)
            self.assertEqual(len(created),4)
            assets.set_metadata_tag.assert_called_once_with(mesh,tenant.TAG,"open")
            assets.does_asset_exist.return_value=True
            assets.get_metadata_tag.return_value="open"
            front.main.side_effect=lambda root,ue:([],[road.MODEL])
            created,kept=tenant.main(ue=ue)
            self.assertEqual(kept,[road.MODEL])
            self.assertEqual(lane.install_voices.call_count,2)

if __name__=="__main__":
    unittest.main()
