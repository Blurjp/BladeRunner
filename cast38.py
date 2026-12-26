"""Register two more calibrated portraits for the Station 06 counter."""
import json
from pathlib import Path


def apply_cast38(s):
    def add(anchor, value):
        nonlocal s
        if s.count(anchor) != 1:
            raise ValueError(('cast38', s.count(anchor), anchor))
        s = s.replace(anchor, value, 1)

    edge = [10, 109, 67, 103, 54, 21, 162, 127, 234, 93, 132, 58, 172,
            136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397,
            288, 361, 323, 454, 356, 389, 251, 284, 332, 297, 338]
    points = json.loads(Path('landmarks19.json').read_text())
    mask = {}
    for actor in (0, 2):
        d = points[str(actor)]
        p = d['landmarks']
        mask[actor] = dict(
            size=d['size'],
            contour=[[round(p[j][0], 1), round(p[j][1], 1)] for j in edge],
            corners=[[round(p[j][0], 1), round(p[j][1], 1)] for j in [33, 133, 362, 263]]
        )
    add('const masks36={', 'const masks36=' + json.dumps(mask, separators=(',', ':'))[:-1] + ',')
    add('  4:[0x17304f,0xc4a068]', '  0:[0x12665e,0xf3e3c5],2:[0x8c311e,0xe6ba81],\n  4:[0x17304f,0xc4a068]')
    add('  4:[[365,477,13,5]', '  0:[[389,381,27,11],[526,376,28,11]],2:[[284,474,22,10],[415,469,30,11]],\n  4:[[365,477,13,5]')
    add('const tone=[4,11,16,17,12,18]', 'const tone=[4,11,16,17,12,18,0,2]')
    add('[.83,.94,1.06,.93]\n ][tone]', '[.83,.94,1.06,.93],\n  [1.06,1.05,1.09,1.22],[.89,.93,.91,.94]\n ][tone]')
    add('height35={value:id===17?1229:1227}', 'height35={value:id===17||id===0?1229:1227}')
    add('const y=({17:[415,387]', 'const y=({0:[382,377],2:[473,470],17:[415,387]')
    add('    17:[[310,416,7.2,6.9]', '''    0:[[389,381,14.3,11.6],[526,376,14.1,11.3]],
    2:[[284,474,12.7,10.7],[415,469,14.6,10.2]],
    17:[[310,416,7.2,6.9]''')
    return s + '\n' + Path('cast38.js').read_text() + '\n'
