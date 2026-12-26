"""Measure socket masks on the four original Lantern Court portraits."""
import json
from pathlib import Path


def apply_actors40(s):
    def extend(anchor, value):
        nonlocal s
        if s.count(anchor) != 1:
            raise ValueError(('actors40', s.count(anchor), anchor))
        s = s.replace(anchor, value, 1)

    def dump(value):
        return json.dumps(value, separators=(',', ':'))

    # Each pupil is calibrated on its source image, independent of donor rig.
    # iris x, iris y, radius, lid height. The first eye on Dev is obscured
    # behind the bridge of his glasses. The fitted geometry uses his near eye
    # for both sockets and mirrors the far gaze in the fragment shader.
    iris = {1: [[405, 374, 9.7, 8.2], [514, 358, 10.1, 8.4]],
            14: [[339, 382, 8.8, 6.4], [442, 368, 9.5, 7.5]],
            19: [[296, 358, 8.2, 6.4], [385, 339, 9.6, 9.3]],
            13: [[318, 350, 12.7, 9.2], [471, 324, 12.2, 10.2]]}
    edge = [10, 109, 67, 103, 54, 21, 162, 127, 234, 93, 132, 58, 172,
            136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397,
            288, 361, 323, 454, 356, 389, 251, 284, 332, 297, 338]
    points = json.loads(Path('landmarks19.json').read_text())
    masks, socket_y = {}, {}
    for actor in iris:
        data = points[str(actor)]
        pts = data['landmarks']
        masks[actor] = dict(size=data['size'],
                            contour=[[round(pts[j][0], 1), round(pts[j][1], 1)] for j in edge],
                            corners=[[round(pts[j][0], 1), round(pts[j][1], 1)] for j in [33, 133, 362, 263]])
        socket_y[actor] = [round((pts[a][1] + pts[b][1]) / 2, 1)
                           for a, b in [(159, 145), (386, 374)]]
    extend('const masks36={', 'const masks36=' + dump(masks)[:-1] + ',')
    extend('  0:[0x12665e,0xf3e3c5]', '''  1:[0xb74b21,0xc3c4bb],14:[0x4b502e,0x911e1d],
  19:[0xd78a22,0x302b26],13:[0x222935,0x3e76aa],
  0:[0x12665e,0xf3e3c5]''')
    extend('const probes={', 'const probes=' + dump(iris)[:-1] + ',')
    extend('const tone=[4,11,16,17,12,18,0,2]', 'const tone=[4,11,16,17,12,18,0,2,1,14,19,13]')
    extend('[.89,.93,.91,.94]\n ][tone]', '''[.89,.93,.91,.94],
  [.94,1.03,1.11,1.05],[.87,.88,.91,.93],[1.06,1.12,1.15,1.2],[.91,1.05,1.14,1.07]
 ][tone]''')
    extend('height35={value:id===17||id===0?1229:1227}', 'height35={value:masks36[id].size[1]}')
    extend('const y=({0:[382,377]', 'const y=(' + dump(socket_y)[:-1] + ',0:[382,377]')
    extend('iris:new T.Vector4(...({', 'iris:new T.Vector4(...(' + dump(iris)[:-1] + ',')
    return s + '\n' + Path('actors40.js').read_text() + '\n'
