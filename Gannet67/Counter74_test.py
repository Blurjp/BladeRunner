"""python -B Counter74_test.py .  Audit locker 07 against the exported GLBs."""
from itertools import product
from math import sqrt, radians, tan, sin, cos
from pathlib import Path
import re
import sys
import unittest
from unittest.mock import patch

import import_road69_test as reader

root = Path(__file__).resolve().parent
if __name__ == '__main__' and len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    root = Path(sys.argv.pop(1)).resolve()
source = (Path(__file__).resolve().parent / 'Source/Gannet/Counter74.h').read_text()


def scalar(name):
    return float(re.search(r'\b' + name + r'=([-\d.]+)', source)[1])


def at(u, v, w):
    return (scalar('MountX') + u, scalar('MountY') + v, scalar('MountZ') + w)


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


def unit(v):
    length = sqrt(dot(v, v))
    return tuple(x / length for x in v)


view = [float(v) for v in re.search(r'View=\{([^}]+)', source)[1].split(',')]
eye, focal = view[:3], .5 / tan(radians(view[6]) / 2)
forward = unit(sub(view[3:6], eye))
right = unit(cross((0, 0, 1), forward))
up = cross(forward, right)


def project(p, aspect):
    offset = sub(p, eye)
    depth = dot(forward, offset)
    assert depth > 15
    return (.5 + focal * dot(right, offset) / depth,
            .5 - aspect * focal * dot(up, offset) / depth)


def intersect(p, tri):
    # Two-sided segment test.
    a, b, c = tri
    d = sub(p, eye)
    e, f = sub(b, a), sub(c, a)
    h = cross(d, f)
    div = dot(e, h)
    if abs(div) < 1e-8:
        return False
    rel = sub(eye, a)
    u = dot(h, rel) / div
    if not 0 <= u <= 1:
        return False
    q = cross(rel, e)
    v = dot(q, d) / div
    return 0 <= v <= 1 - u and 0 <= dot(f, q) / div <= 1


def geometry(name, folder):
    with patch.object(reader, 'folder', root / folder), patch.object(reader.road, 'MODEL', name):
        for _, pts in reader.geometry():
            tri = [tuple(v * 100 for v in pt) for pt in pts]
            if all(max(row) >= low and min(row) <= high for row, low, high in
                   zip(zip(*tri), (-8006, -2331, 139), (-7957, -2208, 169))):
                yield tri


class CounterTests(unittest.TestCase):
    def test_mount_and_locker(self):
        frame = list(geometry('SM_Bell_Signals', 'Signals'))
        self.assertTrue(frame)
        front = max(p[1] for tri in frame for p in tri)
        self.assertTrue(0 < scalar('MountY') - front < 1.0)
        self.assertLess(scalar('MountY') - 1.075, front)
        # No moving element extends to within 25 cm of the legal footpath.
        self.assertLess(scalar('MountY') + 8.14, -2291 - 25)
        frame.extend(geometry('SM_Bell_Road', 'Boulevard'))
        marks = [at(x, y, z) for x, y, z in product((-21, -12, -3, 6, 15, 21), (3.8, 7),
                                                     (-11.4, -4, .36, 6, 11.4))]
        for p in marks:
            self.assertFalse(any(intersect(p, tri) for tri in frame), p)

    def test_view_and_legibility(self):
        # All edges, the three type baselines and both ends of the rail
        # project left of the transcript, below the case title.
        for aspect in (4/3, 16/9, 21/9):
            for x, y, z in product((-23, -17, 10, 23), (0, 4.58, 8.13), (-14, -11, -4, 6, 11, 14)):
                u, v = project(at(x, y, z), aspect)
                self.assertTrue(.01 < u < 600/1280 and 0 < v < 1, (u, v))
                self.assertTrue(v > 104/720 or u > 430/1280, (u, v))
            top = project(at(0, 4.58, 7.405), aspect)[1]
            bottom = project(at(0, 4.58, 4.595), aspect)[1]
            self.assertGreater((bottom - top) * 1280 / aspect, 24)

    def test_notches_and_stamping(self):
        rail = [scalar('RailStart') + i * scalar('Pitch') for i in range(5)]
        self.assertEqual(rail, [-17., -10.25, -3.5, 3.25, 10.])
        for i, x in enumerate(rail):
            notch = project(at(rail[3], 4.6, .36), 16/9)[0]
            slide = project(at(x, 5.24, -2.39), 16/9)[0]
            self.assertEqual(abs(notch - slide) < .003, i == 3)
        for sign, tick, i in product((-1, 1), (0, 3), range(101)):
            theta = sign * (.33 + 2.42 * sin(i * .01 * 3.141592653589793))
            x, z = 17.4 + 6 * sin(theta), -3 + 6 * cos(theta)
            u, v = project(at(x + 1.325, 8.13, z), 16/9)
            self.assertTrue(.01 < u < 600/1280 and .2 < v < .8)
            self.assertGreater(abs(x - rail[tick]), 2.5)


if __name__ == '__main__':
    unittest.main()
