"""Preflight real exports and reject incompatible combinations before editor access."""
import copy
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

import import_gabriel78 as portrait

ROOT = portrait.HOME
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    ROOT = Path(sys.argv.pop(1)).resolve()


class Gabriel(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.api = portrait.adapter()
        cls.parts = portrait.preflight(ROOT, cls.api)

    def test_common_placement(self):
        self.assertEqual(sum(i['triangles'] for i in self.parts.values()), 133202)
        self.assertEqual(len({tuple(i['placement_ue_cm']) for i in self.parts.values()}), 1)
        self.assertEqual(len({tuple(i['rotation_pivot_cm']) for i in self.parts.values()}), 3)

    def test_displaced_joint(self):
        docs = copy.deepcopy(self.parts)
        docs[portrait.ARM]['rotation_pivot_cm'][0] += 1
        with patch.object(self.api, 'read_manifest', side_effect=lambda folder, model: docs[model]):
            with self.assertRaises((RuntimeError, ValueError, AssertionError)):
                portrait.preflight(ROOT, self.api)

    def test_changed_art(self):
        with patch.object(portrait, 'digest', return_value='changed'):
            with self.assertRaises((RuntimeError, ValueError, AssertionError)):
                portrait.main(ROOT, object())


if __name__ == '__main__':
    unittest.main()
