"""Audit an existing export. All damaged examples stay in memory."""
import copy
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

import import_salt79 as salt

ROOT = salt.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    ROOT = Path(sys.argv.pop(1)).resolve()


class SaltSteps(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.api = salt.adapter()
        cls.folder = ROOT / salt.LAYOUT[salt.ROAD][0]
        cls.info, cls.mark = salt.preflight(ROOT, cls.api)
        cls.receipt = json.loads((cls.folder.parent / 'plates79.json').read_text(encoding='utf-8'))

    def test_layout(self):
        self.assertEqual(self.mark, self.receipt['sha256'])
        self.assertEqual(self.receipt['rows'] * self.receipt['columns'], 72)
        self.assertEqual(len(self.info['materials']), 10)
        self.assertEqual(self.api.DEST, '/Game/Ebb/Salt79')

    def test_street(self):
        for key, value in [('open_towers', False), ('east_steps_open', False),
                           ('salt_opening_cm', [0, 310]), ('salt_ue_cm', [-69, 25, 0]),
                           ('cinema_ue_cm', None), ('works_ue_cm', None),
                           ('fbx_sha256', ''), ('salt_shell_sha256', ''), ('materials', {})]:
            with self.subTest(key=key), self.assertRaises(RuntimeError):
                salt.verify_road(self.folder, {**self.info, key: value}, self.api)
        info = copy.deepcopy(self.info)
        info['map_sha256']['T_Bell_01.png'] = ''
        with self.assertRaises(RuntimeError):
            salt.verify_road(self.folder, info, self.api)

    def test_unrelated_print(self):
        for k, value in [('sha256', ''), ('rows', 9), ('height', 2048), ('version', 78)]:
            with self.subTest(key=k), self.assertRaises(RuntimeError):
                salt.verify_glass(self.folder.parent, {**self.receipt, k: value}, self.api)

    def test_before_editor(self):
        with patch.object(salt, 'digest', return_value='invalid'):
            with self.assertRaisesRegex(RuntimeError, 'Street export changed'):
                salt.main(ROOT, object())


if __name__ == '__main__':
    unittest.main()
