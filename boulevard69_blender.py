"""Build the Bell Road extension with Blender 4.3, NumPy, Pillow and DejaVu fonts.

blender -b --python-exit-code 1 -P boulevard69_blender.py -- /tmp/Road69 --preview
blender -b --python-exit-code 1 -P boulevard69_blender.py -- /tmp/Deck72 --steps --towers
blender -b --python-exit-code 1 -P boulevard69_blender.py -- /tmp/Deck75 --steps --towers --works
The local coordinates below are metres in Blender. Positive Y runs from
the Gannet threshold toward Pearl. The Unreal importer flips Y once.
"""
from array import array
from collections import Counter
from functools import lru_cache
from pathlib import Path
from random import Random
import json
import hashlib
import math
import os
import struct
import sys

import bpy
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

base = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
open_towers = '--towers' in sys.argv
open_works = '--works' in sys.argv
open_cinema = '--cinema' in sys.argv
open_salt = '--salt' in sys.argv
if open_salt and not open_cinema:
    raise ValueError('Salt Steps requires --steps --towers --works --cinema --salt')
if open_cinema and not open_works:
    raise ValueError('Low Tide requires --steps --towers --works --cinema')
if open_works and not open_towers:
    raise ValueError('Use --steps --towers with --works to preserve the earlier entrances')
if open_towers and '--steps' not in sys.argv:
    raise ValueError('Use --steps with --towers to keep the repair shop accessible')
out = (base / 'SaltRoad' if open_salt else base / 'CinemaRoad' if open_cinema else base) / 'Boulevard'
out.mkdir(parents=True, exist_ok=True)
origin = [27, .155, 12.5]
name = 'SM_Bell_Road'
path = out / name
rng = Random(690177)
pick, rand = rng.choice, rng.random
np_rng = np.random.default_rng(9671)
both = (-1, 1)
ink, dark, steel, brass, rust, iron = '122333', '0c151f', '435664', 'c28c4d', '824028', '273846'
cream, amber, coral, mint, ice, gold = 'ffe3ba', 'ffaf56', 'ff573d', '34e6c8', '7bc6fb', 'e6a649'
pal = [mint, coral, amber, ice, 'fc8159', 'b398eb', '43ced7', 'ffcf77']
cloth = ['195052', '723326', '244e69', '625137', '792e39', '175359', '704438']
materials, parts, stats = {}, {}, Counter()
fit_lot = None


def finish(code, rough, metal=0, power=0, atlas=None, prefix='BR_'):
    key = prefix + code
    materials[key] = dict(rough=rough, metal=metal, clear=0, power=power, light=power > 0,
                          texture=('T_Bell_%02d.png' % atlas if atlas else None),
                          double_sided=False, alpha=False, opacity=1, vertex_color=True, colors_srgb=set())
    return key


masonry = finish('Stone', .58, .07)
metal = finish('Alloy', .262, .61)
ceramic = finish('Tiles', .288, .154)
lamp = finish('Practical', .37, .1, 3.31)
water = finish('Water', .064, .36)
rubber = finish('Tar', .45, .124)
mark = finish('Enamel', .27, .12)
asphalt = finish('Asphalt', .211, .235, 0, 1)
windows = finish('Windows', .258, .15, .849, 2)
signs = finish('Signs', .37, .08, 2.18, 3)
shops = [
    ('EVENING STAR', 'CAFE   /   24 HOURS'), ('SALTER', 'AIR  AND  WATER'), ('MERCURY', 'SLEEP PODS'),
    ('IRIS CLUB', 'LATE SHOW   /   03'), ('WEST PIER', 'LINE 07   /   HARBOUR'), ('HUSH', 'PRIVATE BATHS'),
    ('ANCHOR', 'NIGHT MACHINISTS'), ('CARBON', 'MOTOR PARTS'), ('PULSE', 'FIRST AID'),
    ('NORTHERN', 'SEAFOOD MARKET'), ('EAST STEPS', 'EXCHANGE   /   LOWER LEVEL'), ('ATLAS', 'WEEKLY RENTALS'),
    ('THIRD SHIFT', 'OPEN TILL DAWN'), ('BRASS KEY', 'LOCKSMITHS'), ('MOON', 'SEAMSTRESS'),
    ('WELD HOUSE', 'BAY   01   /   02'), ('LOW WATER', 'GRILL    /    TAP'), ('BLUE MARLIN', 'ROAST COFFEE'),
    ('SUNSET', 'HOTEL   /   VACANCY'), ('RUBY', 'CURRENCY  AND  CREDIT'), ('LANTERN', 'LOCAL RADIO'),
    ('VANTAGE', 'LENSES AND GLASS'), ('PARK ROW', 'OUTPATIENTS'), ('WINDWARD', 'STAFF SHUTTLE'),
    ('BELL ROAD', 'GOODS    /    CENTRAL'), ('ORBITAL', 'LUGGAGE   /   CHECK IN'), ('THE TALLY', 'BOOKS AND PAPER'),
    ('RED GATE', 'HOT NOODLES'), ('PIER WORKS', 'DRY DOCK  5'), ('GLOW', 'PHARMACY    /    OPEN'),
    ('EMBER', 'TICKETS    /    BOX OFFICE'), ('NIGHT LARK', 'BAR   /   SOUL'),
    ('SALT HOUSE', 'LUNCH COUNTER'), ('FREE PORT', 'BONDED STORES'), ('OTTER', 'RECORDS    /    TAPES'),
    ('CABLE HALL', 'BROADCAST UNION'), ('VISTA', 'WATER TAXI  /  06'), ('ISLANDER', 'SHOES AND LEATHER'),
    ('TURNPIKE', 'LOCAL  /  EXPRESS'), ('PLATFORM 8', 'CITY LINE TRAINS'),
    ('07 / EAST STEPS', 'BELL ROAD    /    REQUEST STOP'), ('WEST PIER', '07    /    PASSENGER BAY'),
    ('TURN BACK', 'ROAD CLOSED   /   FLOOD GATE'), ('SLOW    30', 'PEDESTRIAN CROSSING'),
    ('STAY LEFT', 'HARBOUR    /    WEST'), ('06   /   LYRA', 'EXPRESS    /    STAND CLEAR'),
    ('07    >', 'EAST STEPS'), ('<    07', 'WEST PIER')]


def textures():
    # Mineral aggregate, wheel ruts, spills and sealant drawn in road space.
    n = 1536
    a = np_rng.normal(42, 9, (n, n)).astype('float32')
    v = np.arange(n)[:, None]
    a += np.cos(v * .021) * 3.5 + np.sin(v * .288) * 2.41 - 9 * np.cos(v * .0091) ** 6
    a += np_rng.random((n, n)) ** 34 * 35
    pixels = np.stack([a * .849, a, a * 1.141], axis=-1).clip(0, 255).astype(np.uint8)
    wet = Image.fromarray(pixels)
    d = ImageDraw.Draw(wet, 'RGBA')
    for i in range(80):
        x, y = n * rand(), n * rand()
        pts = [(x, y)]
        for j in range(18):
            x += rand() * 40 - 12
            y += rand() * 36 - 22
            pts.append((x, y))
        d.line(pts, fill=(13, 19, 26, 107), width=1 + i % 3)
    for i in range(28676):
        x, y = int(rand() * n), int(rand() * n)
        d.line([(x, y), (x + rand() ** 3 * 36, y)], fill=(31, 41, 48, 131), width=1)
    wet.save(out / materials[asphalt]['texture'])

    # Four facade types, each with distinct blind heights, floors left
    # dark, warm kitchens, cool workrooms and backlit mechanical levels.
    img = Image.new('RGB', (2048, 2048), '#132432')
    d = ImageDraw.Draw(img)
    for n in range(4):
        bx, by = (n % 2) * 1024, (n // 2) * 1024
        for j in range(16):
            y = by + j * 64
            d.rectangle((bx, y, bx + 1023, y + 62), fill=pick(['#1c2c3c', '#152433', '#1c2a34']))
            bright = rand() < .13
            for i in range(16):
                x = bx + i * 64
                c = pick(['#c99053', '#e6b67e', '#8ec4d0', '#70afc9']) if bright or rand() < .235 else pick(
                    ['#263c55', '#101b27', '#132334', '#304253'])
                inset = [5, 11, 3, 8][n]
                d.rectangle((x + inset, y + 7, x + 63 - inset, y + 46), fill=c)
                if rand() < .49:
                    d.rectangle((x + inset, y + 7, x + 63 - inset, y + int(10 + rand() * 24)), fill='#303c4a')
                if n != 2:
                    d.line((x + 32, y + 7, x + 32, y + 47), fill='#122235', width=3)
                d.line((x + 2, y + 48, x + 62, y + 48), fill='#425264', width=2)
                if i % 4 == 0:
                    d.rectangle((x, y, x + 4, y + 60), fill='#52606d')
    img.save(out / materials[windows]['texture'])

    fonts = Path(os.getenv('BELL_FONTS', '/usr/share/fonts/truetype/dejavu'))
    def face(family, size):
        candidates = [fonts / ('DejaVu' + family + '.ttf')]
        if os.name == 'nt':
            alt = {'SansMono-Bold':'consolab.ttf','SansCondensed-Bold':'arialbd.ttf',
                   'Serif-Bold':'timesbd.ttf','Sans-BoldOblique':'arialbi.ttf'}
            candidates.append(Path(os.getenv('WINDIR', 'C:/Windows')) / 'Fonts' /
                              alt.get(family, 'arialbd.ttf'))
        for path in candidates:
            if path.is_file():
                return ImageFont.truetype(str(path), size)
        raise FileNotFoundError('Set BELL_FONTS to a DejaVu font directory')
    book = Image.new('RGB', (2048, 3072), '#08131b')
    for i, (title, sub) in enumerate(shops):
        panel = Image.new('RGB', (512, 256), '#10252d' if i % 4 else '#271820')
        d = ImageDraw.Draw(panel)
        c = '#' + (amber if i == 40 else mint if i == 41 else pal[i % len(pal)])
        d.rounded_rectangle((10, 10, 502, 245), radius=14, outline=c, width=3)
        d.line((32, 165, 480, 165), fill=c, width=2)
        family = ['SansCondensed-Bold', 'Sans-BoldOblique', 'Serif-Bold', 'Sans-Bold'][i % 4] if i < 40 else 'SansCondensed-Bold'
        f = face(family, 88)
        strip = Image.new('RGB', (int(f.getlength(title)) + 18, 114), panel.getpixel((1, 1)))
        ImageDraw.Draw(strip).text((strip.width / 2, 56), title, font=f, fill=c, anchor='mm')
        panel.paste(strip.resize((451, 117), Image.Resampling.LANCZOS), (30, 29))
        small = face('SansMono-Bold', 23)
        d.text((256, 203), sub, font=small, fill='#ffe5bd', anchor='mm')
        for _ in range(1122):
            x, y = int(rand() * 502), int(rand() * 246)
            d.line((x, y, x + 2, y), fill=pick(['#31414c', '#1d262e', '#334653']))
        book.paste(panel, ((i % 4) * 512, (i // 4) * 256))
    book.save(out / materials[signs]['texture'])


@lru_cache(None)
def rgb(value):
    return tuple(((int(value[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4))


def quad(key, c, pts, uv=(0, 0, 1, 1)):
    # Consume the same seeded shop variations as V70, even on the
    # replaced lots. Narrow the neighbours around their fixed outer seams.
    if fit_lot in (-30, -80, -100):
        return
    if fit_lot is not None:
        edge, scale = (-85, .478) if fit_lot == 'cinema' else lot_adjustments[fit_lot]
        pts = [(edge+(x-edge)*scale, y, z) for x, y, z in pts]
    obj = parts.setdefault((section, key), ([], [], [], []))
    verts, indices, coords, colors = obj
    k = len(verts)
    verts.extend(pts)
    indices.extend([(k, k+1, k+2), (k, k+2, k+3)])
    u, v, U, V = uv
    coords.extend([(u,v), (U,v), (U,V), (u,V)])
    colors.extend([rgb(c)] * 4)
    materials[key]['colors_srgb'].add('#' + c)
    stats[section] += 2


def box(key, c, x, y, z, w, d, h, rot=0):
    a, b = math.cos(rot), math.sin(rot)
    p = [(x + i * w * a / 2 - j * d * b / 2, y + j * d * a / 2 + i * w * b / 2, z + k * h / 2)
         for k in both for j in both for i in both]
    for f in ((0,2,3,1), (4,5,7,6), (0,1,5,4), (3,2,6,7), (1,3,7,5), (2,0,4,6)):
        quad(key, c, [p[i] for i in f])


def strip(key, c, x, y, z, w, d, rot=0):
    a, b = math.cos(rot), math.sin(rot)
    quad(key, c, [(x + u*w*a/2 - v*d*b/2, y + v*d*a/2 + u*w*b/2, z)
                  for u, v in ((-1,-1), (1,-1), (1,1), (-1,1))])


def panel(key, c, x, y, z, w, h, nx, ny, uv):
    quad(key, c, [(x - ny*s*w/2, y + nx*s*w/2, z + k*h/2)
                  for k, s in ((-1,-1), (-1,1), (1,1), (1,-1))], uv)


def sign(index, x, y, z, w, h, nx, ny):
    u, v = (index % 4) / 4, 1 - (index // 4 + 1) / 12
    panel(signs, 'ffffff', x, y, z, w, h, nx, ny, (u+.001,v+.001,u+.249,v+1/12-.001))


def beam(key, c, start, end, w):
    v = Vector(end) - Vector(start)
    up = Vector((0,0,1)) if abs(v.normalized().z) < .95 else Vector((0,1,0))
    s = v.cross(up).normalized() * (w/2)
    b = v.normalized().cross(s).normalized() * (w/2)
    for a, f in ((s,b), (b,-s), (-s,-b), (-b,s)):
        quad(key, c, [tuple(Vector(pt) + a + f*i) for pt, i in ((start,-1), (start,1), (end,1), (end,-1))])


def mesh(section, key, part):
    verts, faces, coords, colors = part
    m = bpy.data.meshes.new(section + '_' + key)
    m.from_pydata(verts, [], faces)
    m.update()
    assert not m.validate(verbose=True), 'Invalid geometry in ' + m.name
    m.materials.append(palette[key])
    attr = m.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
    attr.data.foreach_set('color', array('f', (v for col in colors for v in (*col,1.0))))
    layer = m.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv', array('f', (v for tri in faces for i in tri for v in coords[i])))
    obj = bpy.data.objects.new(m.name, m)
    scene.collection.objects.link(obj)
    return obj


def road(s):
    global section
    section = 'Road'
    # Match the open ends of Pearl Crossing exactly. The inset curbstone
    # belongs to the walkway. Only flat paint and cats' eyes touch lanes.
    mid = 12.255
    box(masonry, ink, 55*s, mid, -.261, 100, 17.15, .239)
    for j in range(5):
        x = s * (15 + 20*j)
        strip(asphalt, 'ffffff', x, mid, -.14, 20, 17.15)
        strip(mark, 'b6b296', x - 1.2*s, mid + 2.1*s, -.134, 2.4, .178)
        for d in both:
            strip(mark, 'c9c9b7', x + .269*s, mid + 2.1*s + .191*d, -.134, 1.17, .175, -.413*d*s)
    for d in both:
        y = 3.68 if d < 0 else 20.83
        width = 3.68 if d < 0 else 4.17
        box(masonry, dark, 55*s, y + d*width/2, -.156, 100, width, .292)
        for i in range(50):
            x = (6 + 2*i)*s
            for t in range(3):
                p = (width - .202)/3
                tone = pick(['454e53','525b5c','49515a','394956'])
                u, v, w, depth = x, y+d*(.202+p*(t+.5)), 1.992, p-.008
                if open_towers and t == 2 and abs(x+30) <= 6:
                    # Each lobby supplies its own last 20 cm of paving.
                    # Split only the two tiles straddling the facade edges.
                    if abs(x+30) == 6:
                        end = 1 if x > -30 else -1
                        box(ceramic,tone,x+end*.625,v,-.05,.742,depth,.1)
                        u, w = x-end*.375, 1.242
                    v -= d*.1
                    depth -= .2
                box(ceramic,tone,u,v,-.05,w,depth,.1)
            box(masonry, '647079', x, y+d*.099, -.086, 1.995, .195, .17)
            strip(mark, 'd0a14b' if i%4 else '483326', x, y+d*.087, .003, 1.831, .089)
            if open_towers and x == -30:
                continue  # drop the kerb paint and centre lines beneath the crossing
            strip(mark, 'd89e45', x, y-d*.442, -.136, 1.649, .094)
            for Y in (mid + d*.113, mid + d*4.138):
                strip(mark, 'b8823e' if abs(Y-mid)<1 else 'b8bbaa', x, Y, -.135, 1.981 if abs(Y-mid)<1 else 1.214, .088)
            if i % 4 == 1:
                strip(metal, dark, x, y-d*.238, -.134, 1.149, .339)
                for j in range(16):
                    strip(metal, steel, x-.532+.071*j, y-d*.238, -.132, .038, .317)
                strip(lamp, amber, x, mid + d*.152, -.127, .111, .069)
        for i in range(81):
            x = s*(6.28 + 97.19*rand())
            z = -.1389 + i*.000018
            strip(water, pick(['243443','304051','263745','222f3b']), x,
                  y-d*(.71+rand()*6.64), z, .152+rand()**2*1.679, .013+rand()**3*.115, rand()*.14-.07)
    # Dark repair patches stay below lane paint and wet seams.
    for n in range(17):
        x = s*(7.4 + n*5.847)
        for j in range(3):
            strip(rubber, '18242b', x+.29*j, mid-6.3+3.147*(n%5)+.019*j, -.1394+j*.0001,
                  1.611, .023, .161-j*.109)
    # Worn zebra stripes and pickup bays at the route's two termini.
    stop = 70 if s > 0 else -80
    k = -s
    by = 3.68 if s > 0 else 20.83
    for i in range(16):
        strip(mark, 'b2ac92', stop-6*s, 4.645+.99*i, -.131, 2.147, .413)
    for d in both:
        strip(mark, gold, stop+d*3.514, by-1.584*k, -.131, .093, 2.59)
        strip(mark, gold, stop+d*2.57, by-2.873*k, -.131, 1.972, .093)
        for j in range(7):
            strip(mark, 'a4a792', stop-6*s+1.387*d, 5.303+j*2.249, -.131, .11, .632)
    for j in range(24):
        strip(mark, 'bd8a36', stop-3.294+j*.284, by+.416*k, .003, .137, .477, .199)
    # Restrict the warning gate to the last 55 cm of the drivable strip.
    for j in range(7):
        x = 104.70*s
        y = 4.944+2.429*j
        box(masonry, '665d54', x, y, .318, .499, 2.383, .934)
        box(metal, dark, x-.253*s, y, .471, .033, 2.278, .374)
        for t in range(6):
            a = y-.969+.369*t
            beam(mark, gold, (x-.302*s,a-.062,.332), (x-.302*s,a+.062,.619), .116)
        box(lamp, coral, x-.014*s, y, .827, .222, .296, .088)
    # Towers flanking a lit, gated service tunnel extend the sightline.
    box(masonry, iron, 108*s, 12.25, -.236, 6, 25, .172)
    box(masonry, ink, 111.07*s, 12.25, 2.65, .211, 25, 6.26)
    for i in range(4):
        x = (106+i*1.47)*s
        box(metal, iron, x, mid, 6.05, .401, 25.71, .819)
        box(lamp, amber if i % 2 else coral, x, mid, 5.612, .133, 19.71, .085)
        for k in range(3):
            y = mid+(k-1)*8.411
            box(metal, steel, x, y, 2.83, .402, .661, 5.71)
            box(lamp, coral, x-.229*s, y, 2.38, .039, .23, 4.193)
    # Fluted, double-leaf floodgates and paired red clearance signals.
    for i in range(2):
        y = mid - 4.205 + i*8.41
        box(metal, steel, 110.85*s, y, 2.56, .223, 7.76, 5.34)
        for k in range(13):
            box(metal, iron,110.644*s,y,.149+.397*k,.199,7.72,.291)
        for d in both:
            beam(metal, brass, (110.477*s,y-2.965,2.483+d*2.138),
                 (110.477*s,y+2.965,2.483-d*2.138),.115)
            box(lamp,coral,110.324*s,y+d*3.411,2.467,.035,.049,4.599)
            for j in range(3):
                beam(lamp,amber,(110.26*s,y-1.717+j*1.592,2.457+d*.713),
                     (110.26*s,y-1.147+j*1.592,2.457),.111)
    box(metal, ink, 105.994*s, mid, 4.821, .38, 5.821, 1.441)
    sign(42,105.791*s,mid,4.821,5.721,1.339,-s,0)


def tower(x, y, foot, w, d, h, district, detail):
    global section
    section = 'Skyline' if not detail else 'Avenue'
    tone = pick([ink,iron,'314654','2c4248','243451','4a413a'])
    c = pal[district % len(pal)]
    box(masonry, tone, x, y, foot+h/2, w, d, h)
    uv = ((district%2)*.5, ((district//2)%2)*.5)
    for i, j, span in ((0,1,w),(0,-1,w),(1,0,d),(-1,0,d)):
        px, py = x+i*(w/2+.017), y+j*(d/2+.017)
        n = 2 if h>58 else 1
        for f in range(n):
            panel(windows, pick(['ffffff','c6dbe9','ffd8c7','9abbda']), px, py,
                  foot+(.5+f)*h/n, span-.45,h/n-.46,i,j,(uv[0]+.003,uv[1]+.003,uv[0]+.497,uv[1]+.497))
    box(metal, iron, x, y, foot+h, w+.25, d+.25, .417)
    box(masonry, tone, x, y, foot+h+1.17, .612*w, d*.67, 2.316)
    if district%3 == 0 or detail:
        box(lamp, c, x, y, foot+h-.374, w+.071,d+.071,.163)
        if detail:
            for k in both:
                box(metal, steel, x+k*w*.44, y, foot+h*.51, .261, d+.197, h*.974)
            for j in range(3):
                box(metal, ink, x-w*.32+j*.519,y,foot+h*.604,.253,d+.194,h*.754)
            box(lamp, c, x-w*.32,y,foot+h*.647,.154,d+.274,h*.354)
        height = 3.29 + rand()*6.15
        box(metal, iron, x,y,foot+h+2.1+height*.5,.147,.146,height)
        box(lamp, coral, x,y,foot+h+2.1+height,.226,.222,.36)


def shop(x, side, i):
    global section
    section = 'Arcade'
    # Front normal points toward the road. Keep the sidewalk clear below
    # three metres. The visual interiors are shallow, closed display bays.
    k = -side
    y = 25 if side > 0 else 0
    aim = lambda v: y+k*v
    c, base = pal[i%8], pick(cloth)
    body = pick(['445762','485466','6b5648','565d5f','324b54'])
    box(masonry, body,x,aim(-4.107),5.67,9.986,7.814,11.54)
    for j in range(4):
        u = x-3.571+2.368*j
        entry = (j == i%4)
        box(metal, ink,u,aim(-.186),1.652,2.236,.143,3.184)
        box(ceramic, pick(['122f38','143442','303f41','142738']),u,aim(-.111),1.596,2.073,.052,2.944)
        for d in both:
            box(metal, steel,u+d*1.058,aim(-.023),1.592,.064,.178,3.108)
        if entry:
            box(metal, brass,u,aim(-.005),1.494,.066,.112,2.932)
            box(metal, brass,u+.247,aim(.054),1.157,.054,.041,.567)
            box(lamp, c,u,aim(-.041),2.603,1.65,.234,.038)
        else:
            # Lit shop windows with assorted bottles, boxes and shelf lips.
            for h in (.626,1.255,1.903):
                box(metal, iron,u,aim(.018),h,2.089,.198,.097)
                for n in range(5):
                    ht = .129+.291*rand()
                    box(masonry, pick([base,brass,'587678','957e6a',rust]),
                        u-.776+n*.386,aim(.016),h+ht*.5+.051,.311,.134,ht)
                box(lamp, c if i%3 else cream,u,aim(.072),h-.048,1.948,.039,.021)
            box(metal, iron,u,aim(.07),.286,2.131,.249,.514)
            for n in range(4):
                box(metal, base,u,aim(.006),2.715+n*.098,2.032,.129,.057)
        # Enamel door aprons and vertical ribs reflect the under-awning lamps.
        box(metal,steel,u-.917,aim(.169),1.592,.055,.055,2.917)
        box(metal,iron,u+.917,aim(.169),1.592,.055,.055,2.917)
        if entry:
            box(lamp,c,u+.726,aim(.049),1.497,.047,.032,2.079)
            box(lamp,c,u-.726,aim(.049),1.497,.047,.032,2.079)
            box(metal,steel,u,aim(.012),.321,1.421,.128,.472)
        for h in (5.876,8.7):
            box(metal, ink,u,aim(-.116),h,1.915,.283,2.08)
            box(lamp if rand()<.352 else ceramic,pick(['a6a480','945633','487a92','453524']),
                u,aim(.048),h,1.691,.068,1.785)
            box(metal, steel,u,aim(.117),h,.078,.079,1.933)
            box(metal, steel,u,aim(.117),h+.387,1.845,.079,.061)
            if rand() < .51:
                for m in range(4):
                    box(metal,base,u,aim(.166),h+.862-.111*m,1.79,.084,.055)
    for d in both:
        u = x+d*4.851
        box(metal, iron,u,aim(.004),5.75,.193,.423,11.42)
        box(metal, brass,u+d*.072,aim(.261),5.51,.065,.111,10.82)
        for j in range(5):
            box(metal, steel,u,aim(.163),1.39+j*2.312,.279,.354,.171)
    for h in (4.721,7.312,10.49):
        box(metal, steel,x,aim(.084),h,9.965,.817,.203)
        box(metal, iron,x,aim(.241),h-.102,9.948,.679,.064)
    box(metal, base,x,aim(.034),3.965,9.691,.523,1.305)
    box(metal, ink,x,aim(.328),3.965,8.345,.112,1.213)
    sign(24 if i in (4,10) else i,x,aim(.399),3.965,6.669,1.108,0,k)
    for d in both:
        for n in range(3):
            box(lamp,c,x+d*(3.608+n*.177),aim(.426),3.94,.079,.045,.781-.14*n)
    # Repeated service canopies and lit underside. Power and water links
    # remain outside the driving envelope.
    depth = 1.12+rand()*1.377
    box(metal,iron,x,aim(depth*.5),3.173,9.768,depth,.174)
    box(metal,base,x,aim(depth),3.155,9.761,.122,.226)
    box(lamp,c,x,aim(depth+.073),3.118,9.568,.034,.036)
    for u in (x-3,x,x+3):
        box(lamp,cream,u,aim(depth*.618),3.067,1.483,.151,.032)
        beam(metal,steel,(u,aim(.598),4.628),(u,aim(depth),3.24),.041)
    if i%2:
        u = x+3.67
        box(metal, dark,u,aim(1.95),6.673,.193,3.174,1.372)
        for d in both:
            sign(i,u+.106*d,aim(1.95),6.673,3.057,1.213,d,0)
            box(metal,iron,u,aim(.918),6.673+d*.554,.168,1.926,.084)
        box(lamp,c,u,aim(3.548),6.673,.104,.057,1.297)
    else:
        for n in range(2):
            u=x-3.91+n*1.19
            box(metal,steel,u,aim(.511),7.758,1.15,.704,.786)
            for t in range(6):
                box(metal,ink,u,aim(.887),7.506+t*.092,.905,.071,.034)
    # Long-arm streetlights cast from the building edge, above utility level.
    beam(metal,steel,(x,aim(.22),7.42),(x,aim(5.45),6.129),.109)
    beam(metal,iron,(x,aim(.22),6.16),(x,aim(5.45),6.129),.131)
    box(metal,ink,x,aim(5.1),6.011,.684,1.321,.196)
    box(lamp,ice if i%2 else amber,x,aim(5.1),5.893,.473,1.072,.069)
    if i%3:
        tower(x,aim(-5.314),11.073,9.689,10.192,14+rand()*43,i,True)
    if (x, side) in ((70,-1),(-80,1)):
        target = 40 if side < 0 else 41
        stop_y = 1.78 if target == 40 else 22.90
        box(metal,ink,x,stop_y,4.922,6.396,.242,1.545)
        sign(target,x,stop_y+k*.13,4.922,6.214,1.414,0,k)
        for d in both:
            beam(metal,brass,(x+d*2.649,aim(.175),5.662),(x+d*2.649,stop_y,5.662),.097)
            box(lamp, amber if target == 40 else mint,x+d*3.169,stop_y,4.922,.068,.276,1.493)
            # A sign legible when approaching along either verge.
            sign(46 if target==40 else 47,x+2.853+.126*d,stop_y,3.749,2.472,.716,d,0)
        box(metal,ink,x+2.853,stop_y,3.749,.221,2.552,.777)
        # A timetable occupies the wall behind the boarding area.
        u=x-3.7
        box(metal,steel,u,aim(.381),1.544,1.312,.163,2.155)
        box(metal,ink,u,aim(.476),1.544,1.215,.049,1.987)
        sign(target,u,aim(.512),2.119,1.149,.512,0,k)
        for j in range(8):
            box(lamp,pal[j],u-.372,aim(.516),.873+j*.129,.132,.023,.038)
            box(ceramic,cream,u+.042,aim(.517),.873+j*.129,.566,.023,.033)
            box(lamp,amber,u+.414,aim(.518),.873+j*.129,.099,.029,.029)
        box(lamp,cream,u,aim(.513),2.519,1.238,.047,.087)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    return bpy.context.scene


def setup_material(key, spec):
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    tree = m.node_tree
    nodes = tree.nodes
    link = tree.links.new
    vertex = nodes.new('ShaderNodeVertexColor')
    vertex.layer_name = 'Paint'
    vertex.location = (-840, 320)
    color = vertex.outputs['Color']
    p = nodes.get('Principled BSDF')
    p.inputs['Metallic'].default_value = spec['metal']
    p.inputs['Roughness'].default_value = spec['rough']
    p.inputs['Coat Weight'].default_value = spec['clear']
    p.inputs['Alpha'].default_value = spec['opacity']
    m.use_backface_culling = not spec['double_sided']
    if spec['opacity'] < 1:
        m.surface_render_method = 'BLENDED'
    if spec['texture']:
        tex = nodes.new('ShaderNodeTexImage')
        tex.name = 'Bell'
        tex.location = (-840, 100)
        img = bpy.data.images.load(str(out / spec['texture']), check_existing=True)
        img.colorspace_settings.name = 'sRGB'
        if not img.packed_file:
            img.pack()
        tex.image = img
        if spec['alpha']:
            link(tex.outputs['Alpha'], p.inputs['Alpha'])
        multiply = nodes.new('ShaderNodeMixRGB')
        multiply.location = (-450, 220)
        multiply.blend_type = 'MULTIPLY'
        multiply.inputs[0].default_value = 1
        link(color, multiply.inputs[1])
        link(tex.outputs['Color'], multiply.inputs[2])
        color = multiply.outputs[0]
    link(color, p.inputs['Base Color'])
    if spec['light']:
        link(color, p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = spec['power']
    return m


def bounds(parts):
    points = [o.matrix_world @ Vector(v) for o in parts for v in o.bound_box]
    return [[round(op(v[j] for v in points), 5) for j in range(3)] for op in (min, max)]


def world(x, y, z):
    return Vector((x, y, z))


def direction(o, at, target):
    o.location = world(*at)
    o.rotation_euler = (world(*target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(o)


def camera(title, at, target, lens):
    data = bpy.data.cameras.new(title)
    data.lens = lens
    data.clip_start = .025
    obj = bpy.data.objects.new(title, data)
    direction(obj, at, target)
    return obj


def area(title, at, target, size, power, rgb):
    data = bpy.data.lights.new(title, 'AREA')
    data.shape = 'DISK'
    data.size = size
    data.energy = power
    data.color = rgb
    direction(bpy.data.objects.new(title, data), at, target)



def viaduct():
    global section
    section = 'Skyline'
    for s in both:
        for i in range(14):
            x = -144 + 22*i
            h = 26 + rand()*89
            tower(x,12.5+s*36,-.7,17+rand()*4,16+rand()*5,h,i,False)
            tower(x+8,12.5+s*62,-.7,18+rand()*3,16+rand()*6,45+rand()*127,i+4,False)
        for n in range(3):
            for j in range(7):
                x = s*(124+n*24+rand()*3)
                y = -47+j*20+n*3.5
                if n==0 and j==3:
                    continue
                tower(x,y,-1.4,16+rand()*4,13+rand()*6,14+n*24+rand()*89,n+j,False)
        tower(122*s,12.5,6.481,17.98,15.721,21+rand()*24,5,True)
        tower(143*s,11.76,3.441,18.67,16.314,77+rand()*45,1,True)
    section = 'Transit'
    for s in both:
        # A knotted overhead electrical run and suspended signal lanterns.
        for m in range(4):
            x= s * (13.24 + m*25.12)
            def hanger(f):
                return 7.46 + 1.81*(f/12.5-1)**2
            for j in range(16):
                a,b = 25*j/16, 25*(j+1)/16
                beam(metal,iron,(x,a,hanger(a)),(x,b,hanger(b)),.038)
                if j in (5,8,11):
                    box(metal,ink,x,a,hanger(a)-.279,.207,.271,.569)
                    box(lamp,amber if j!=8 else mint,x,a,hanger(a)-.581,.168,.179,.071)
        # Over-road bridges below the metro line. Paired projecting rails
        # trace the long vanishing point against both sides of the road.
        for d in both:
            y = 12.5+9.7*d
            spans = [(55*s,100)]
            if open_towers and s < 0:
                spans = [(-70.875,68.25), (-14.125,18.25)]
            for cx, length in spans:
                for k in both:
                    box(metal,iron,cx,y+k*.611,11.96,length,.251,.284)
                box(metal,dark,cx,y,11.49,length,1.522,.692)
                box(lamp,ice if d>0 else amber,cx,y-d*.776,11.52,length-.048,.062,.056)
            for m in range(10):
                x=(10+m*10)*s
                if open_towers and x == -30:
                    continue
                beam(metal,steel,(x,12.5+d*12.83,8.864),(x,y,11.54),.243)
                box(metal,steel,x,y+d*1.227,11.3,.311,3.456,.545)
        for j in range(4):
            x = (22.6 + 24.45*j)*s
            if open_towers and s < 0 and j == 0:
                x = -21.64
            z = 8.152 + (j%2)*1.08
            # Service catwalk with a zigzag lattice and overhead markers.
            box(metal,iron,x,12.5,z,2.163,25.1,.581)
            for d in both:
                box(metal,steel,x+d*1.044,12.5,z+1.753,.114,25,.213)
                for i in range(14):
                    a = i*1.783
                    beam(metal,steel,(x+d*1.039,a,z+.19),(x+d*1.039,a+.884,z+1.741),.088)
                    beam(metal,steel,(x+d*1.039,a+.884,z+1.741),(x+d*1.039,a+1.783,z+.19),.088)
                box(lamp,mint if j%2 else amber,x+d*1.098,12.5,z-.111,.033,24.751,.076)
                k = 46 if d<0 else 47
                box(metal,ink,x+d*1.217,12.5,z+1.001,.212,6.273,1.721)
                sign(k,x+d*1.336,12.5,z+1.001,6.178,1.641,d,0)
            for k in (5,12.5,20):
                box(lamp,cream,x,k,z-.346,.284,2.477,.062)
        # Elevated, stationary commuter consists with gangways, fluted roofs,
        # door recesses, passenger glazing and red signal heads.
        for j in range(2):
            x = (33.7+j*59.31)*s
            z = 16.611+4.13*j
            # Shift the west shuttle off the lift shafts. End its shortened
            # train at the verge rails instead of inside the next two shops.
            short = open_towers and s < 0 and j == 0
            if short:
                x = -40.77
            box(metal,dark,x,12.5,z-1.321,3.721,20.46 if short else 40.84,1.129)
            for side in both:
                box(metal,steel,x+side*1.497,12.5,z-.695,.18,21.79 if short else 42.226,.289)
                box(lamp,amber,x+side*1.873,12.5,z-1.023,.041,19.29 if short else 39.72,.108)
            lights = iter([pick(['e3bc84','b39f84','83bfc6','677891']) for _ in range(64)])
            for i in range(4):
                if short and i not in (1,2):
                    continue
                y = -2.98+i*10.218
                box(metal,steel,x,y,z+.81,2.769,9.821,2.532)
                box(metal,ink,x,y,z+2.07,2.482,9.694,.281)
                box(metal,iron,x,y+5.012,z+.784,2.351,.532,1.811)
                for d in both:
                    u = x+1.402*d
                    box(metal,ink,u,y,z+1.12,.062,9.789,1.117)
                    for k in range(8):
                        v = y-4.108+1.17*k
                        if k in (1,6):
                            box(metal,brass,u+.052*d,v,z+.684,.097,.949,2.127)
                        box(lamp,next(lights),u+.106*d,v,z+1.156,.056,.852,.646)
                    box(lamp,coral,u+.115*d,y,z+.27,.063,9.514,.058)
            for d in both:
                box(metal,iron,x,12.5+d*(9.7 if short else 12.472),z-3.921,1.338,1.362,5.948)


def arcade_opening():
    # Make contiguous space for the real 14 m repair shop on the lower
    # three lots. The door line is X 66.25 to 68.55 relative to Gannet.
    global section
    section = 'Arcade'
    for x, width in ((59.35, 8.70), (81.65, 6.70)):
        box(masonry, '34434a', x, -4.59, 3.79, width, 8.58, 7.65)
        for j in range(3):
            p=x+(j-1)*width/3.2
            box(metal, ink, p, -.242, 2.45, width*.28, .17, 4.86)
            for n in range(19):
                box(ceramic, '435464', p, -.133, .28+n*.176, width*.268, .088, .146)
            box(lamp, mint, p, -.114, 4.26, width*.25, .08, .07)
            sign(6 if j==1 else 45, p, -.05, 3.764, width*.24, .364, 0, 1)
    box(masonry, '35414e', 70, -4.65, 8.74, 29.9, 9, 5.52)
    for j in range(15):
        box(lamp, ice if j%5 else amber, 56+2*j, -.08, 8, 1.66, .083, 1.21)
    box(metal, steel, 70, -.1, 6.12, 29.88, .4, .253)
    sign(40, 70, .18, 6.84, 5.68, 1.03, 0, 1)
    tower(70,-6.8,11.31,17.4,9.66,38,1,True)


def tower_crossing():
    """Two independent level entrances and a marked crossing on the shared street."""
    global section
    section = 'Road'
    x = -30
    for side in both:
        y = 3.68 if side < 0 else 20.83
        edge = y - side*.44
        # The walking controller interpolates the 14 cm drop over 44 cm.
        # Order both ramps upwards for the street's one-sided materials.
        a, b = x+side*1.59, x-side*1.59
        quad(masonry, '61686a', [(a,y,0), (b,y,0), (b,edge,-.139), (a,edge,-.139)])
        for u in (a,b):
            box(metal, iron, u, y-side*.22, -.074, .056, .44, .148)
        for n in range(17):
            strip(mark, gold, x+(n-8)*.182, y+side*.43, .005, .112, .28)
        for d in both:
            strip(metal, iron, x+d*1.38, y+side*1.79, .003, .101, 2.03)
            for n in range(6):
                strip(lamp, mint if side < 0 else amber, x+d*1.38,
                      y+side*(.94+n*.34), .005, .043, .154)
    for i in range(16):
        y = 4.755+i
        strip(mark, 'bab395', x, y, -.13, 2.32, .437)
        for d in both:
            strip(mark, gold, x+d*1.451, y, -.13, .078, .463)

    # Fluted expansion joints between the narrower shops and the independent
    # tower meshes. The rail ends carry the same two colours as the kerbs.
    section = 'Arcade'
    for side in both:
        y = 0 if side < 0 else 25
        tone = mint if side < 0 else amber
        for d in both:
            u = x+d*6.5
            box(masonry, dark, u, y+side*4.72, 5.68, .12, 9.49, 11.51)
            box(metal, steel, u, y-side*.115, 5.72, .117, .367, 11.44)
            box(metal, brass, u, y-side*.311, 5.71, .085, .038, 11.33)
            for n in range(6):
                box(lamp, tone, u, y-side*.342, .927+n*1.862, .053, .031, 1.416)
            box(metal, iron, x+d*6.801, 12.5+side*9.7, 11.68, .22, 1.601, 1.094)
            box(lamp, coral, x+d*6.673, 12.5+side*9.7, 11.69, .044, 1.471, .087)


lot_adjustments = {'salt-west': (-85, .835), 'salt-east': (-55, .652),
                   -40: (-45, .846), -20: (-15, .846),
                   -90: (-95, .488), -70: (-65, 1.088)}


def works_opening():
    """Replace the sealed bay with an open span supporting the winding floor."""
    global section
    section = 'Arcade'
    x = -83
    for side in both:
        u = x+side*7.061
        box(masonry, dark, u, -4.05, 5.61, .118, 8.18, 11.46)
        box(metal, steel, u, .154, 5.62, .117, .345, 11.24)
        box(metal, brass, u, .336, 5.46, .066, .025, 10.91)
        for i in range(6):
            box(lamp, amber, u, .36, .43+i*.44, .046, .026, .26)
    # Ribbed service gallery and two banks of patterned wired glass, above
    # the depot's own sign and canopy. No backing under the workshop.
    box(masonry, '354451', x, -4.31, 8.84, 14.025, 8.017, 5.19)
    for h in (6.405, 8.85, 11.295):
        box(metal, iron, x, -.02, h, 14.01, .752, .24)
        box(metal, steel, x, .357, h+.085, 14, .046, .068)
        box(lamp, amber if h == 6.405 else ice, x, .318, h-.138, 13.78, .061, .04)
    for i in range(7):
        u = x + (i-3)*1.915
        for j in range(2):
            h = 7.628 + 2.445*j
            box(metal, dark, u, -.164, h, 1.89, .34, 2.156)
            panel(windows, 'f2b782' if (i+j)%3 else '74abc2', u, .012, h, 1.8, 2.076,
                  0, 1, (.05+i*.032, .514+j*.2, .08+i*.032, .568+j*.2))
            box(metal, steel, u, .058, h, .052, .099, 2.088)
            for k in (-1,0,1):
                box(metal, iron, u, .082, h+k*.514, 1.842, .119, .042)
            if i in (0, 6) or (i==4 and j==0):
                for k in range(11):
                    box(metal, steel, u, .181, h-.934+k*.187, 1.85, .115, .122)
    # The curbside joists carry the existing viaduct. Keep this last in
    # the seeded sequence so the distant skyline remains identical.
    tower(x, -5.39, 11.34, 13.26, 9.61, 26.7, 2, True)


def cinema_opening():
    """A former cable house tucked under the western train span."""
    global section
    section = 'Arcade'
    x = -97.
    for s in both:
        # Keep the whole 14 m shell free, including the sign and valance.
        u = x+s*7.086
        box(masonry, '30383f', u, 29, 5.75, .16, 8.1, 11.7)
        for k in range(3):
            box(metal, brass if k == 1 else steel, u, 24.948-.048*k, 5.71,
                .143-.029*k, .111, 11.38)
            box(lamp, amber, u, 24.751, .52+k*1.508, .071, .026, 1.26)
    box(masonry, '3d3331', x, 29.265, 8.887, 14.01, 8.33, 5.22)
    for j in range(2):
        z = 7.496 + j*2.55
        for i in range(10):
            u = x+(i-4.5)*1.36
            box(metal, dark, u, 25.041, z, 1.32, .263, 2.189)
            panel(windows, ('df9f64','657a85','899fa2','935f5c')[(i+j*2)%4],
                  u, 24.89, z, 1.187, 1.91, 0, -1,
                  (.03+.05*i,.18+j*.31,.079+.05*i,.279+j*.31))
            for k in both:
                box(metal, steel, u+k*.606, 24.828, z, .074, .164, 2.2)
            for k in range(2 if i%3 else 9):
                box(metal, iron, u, 24.816, z-.861+.211*k, 1.224, .145, .082)
            if (i+3*j)%5 == 0:
                box(lamp, amber, u, 24.798, z+.81, 1.14, .041, .06)
        box(metal, brass, x, 24.936, z-1.146, 14.014, .792, .147)
        box(lamp, ice if j else amber, x, 24.524, z-1.204, 13.96, .045, .036)
    # A continuous screened stair and street-facing maintenance landing.
    box(metal, dark, x, 24.629, 11.414, 14.227, 1.24, .201)
    for i in range(32):
        box(metal, steel, x+(i-15.5)*.446, 24.021, 11.974, .039, .047, 1.041)
    box(metal, brass, x, 24.021, 12.499, 14.211, .069, .056)
    tower(x, 30.22, 11.497, 13.383, 9.82, 35.041, 5, True)


def salt_opening():
    """Bake the hall into the same ten Bell Road material slots."""
    global section
    section = 'Arcade'
    shell = json.loads((base / 'SaltShell.json').read_text(encoding='utf-8'))
    assert shell['origin'] == [-69, 25, 0] and shell['schema'] == 1
    assert shell['count'] == len(shell['boxes']) + len(shell['beams']) == 1756
    keys = {'Stone': masonry, 'Alloy': metal, 'Tiles': ceramic, 'Tar': rubber, 'Practical': lamp}

    def at(point):
        return point[0]-69, point[1]+25, point[2]

    for kind, tone, x, y, z, w, depth, height in shell['boxes']:
        box(keys[kind], tone, x-69, y+25, z, w, depth, height)
    for kind, tone, start, end, thickness in shell['beams']:
        beam(keys[kind], tone, at(start), at(end), thickness)
    # Keep the unchanged street on either side and support the upper washroom.
    for side in both:
        box(masonry, '3f3835', -69+side*7.22, 28.69, 5.963, .412, 7.36, 12.005)
        box(metal, brass, -69+side*7.123, 24.946, 5.942, .115, .118, 11.819)
    tower(-69, 30.18, 12.25, 13.023, 9.12, 31.17, 4, True)


def assemble():
    global fit_lot
    textures()
    for s in both:
        road(s)
    # Relocate the two station storefronts, keeping all forty names unique.
    lots = [(s*(10+10*i), d) for s in both for d in both for i in range(10)]
    labels = list(range(40))
    for loc, slot in (((70,-1),10),((-80,1),4)):
        a, b = lots.index(loc), labels.index(slot)
        labels[a], labels[b] = labels[b], labels[a]
    for (x,d), i in zip(lots, labels):
        if '--steps' in sys.argv and d==-1 and x in (60,70,80):
            continue
        fit_lot = x if open_towers and x in (-40,-30,-20) else None
        if open_works and d == -1 and x in (-90,-80,-70):
            fit_lot = x
        if open_cinema and d == 1 and x in (-100,-90):
            fit_lot = -100 if x == -100 else 'cinema'
        if open_salt and d == 1 and x in (-80, -70, -60):
            # Shop still consumes its seeded detail draws. Other lots stay put.
            fit_lot = {-80: 'salt-west', -70: -80, -60: 'salt-east'}[x]
        shop(x,d,i)
        fit_lot = None
    if '--steps' in sys.argv:
        arcade_opening()
    if open_towers:
        tower_crossing()
    viaduct()
    if open_works:
        works_opening()
    if open_cinema:
        cinema_opening()
    if open_salt:
        salt_opening()
    for meta in materials.values():
        meta['colors_srgb'] = sorted(meta['colors_srgb'])


def studio():
    scene.world = bpy.data.worlds.new('Bell Road / Rain')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.075, .139, .225, 1)
    bg.inputs['Strength'].default_value = .45
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.cycles.max_bounces = 4
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.use_denoising = False
    scene.cycles.sample_clamp_indirect = 2.8
    scene.cycles.sample_clamp_direct = 22.0
    scene.render.resolution_x, scene.render.resolution_y = 1600, 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = '//Road_Still.png'
    scene.view_settings.view_transform = 'AgX'
    for s in both:
        for i in range(10):
            x = s*(10+i*10)
            for d in both:
                y = 12.5+d*7.4
                rgb = (1., .459, .176) if (i+int(d>0))%2==0 else (.2, .66, 1.)
                area('Verge light', (x,y,5.82),(x,y-2.24*d,0),1.534,827,rgb)
                area('Display light', (x,12.5+11.216*d,2.977),
                     (x,12.5+12.471*d,.679),2.13,326,rgb)
    for s in both:
        area('Storm barrier', (107.77*s,12.25,4.9),(111*s,12.25,2.85),5.495,647,(1,.476,.248))
        for x in (18,48,78,104):
            area('Sky spill',(s*x,12.5,26),(s*x,12.5,0),16,7604,(.258,.474,1.))
    cameras = {
        'East':camera('01 • East Steps', (35.9,9.312,1.296),(65,12.924,5.96),29),
        'West':camera('02 • West Pier', (-58,16.34,1.331),(-82,15.24,5.839),31),
        'Stop':camera('03 • Last service', (61.37,13.77,1.511),(70.4,0,3.769),30),
    }
    set_view(cameras['East'])
    return cameras


def set_view(cam):
    scene.camera = cam
    for screen in bpy.data.screens:
        for editor in screen.areas:
            if editor.type == 'VIEW_3D':
                view = editor.spaces.active
                view.overlay.show_overlays = False
                view.shading.color_type = 'VERTEX'
                view.region_3d.view_perspective = 'CAMERA'



def render_preview(cameras):
    folder = base / 'Preview'
    folder.mkdir(exist_ok=True)
    scene.render.resolution_percentage = 60
    scene.cycles.samples = 12
    # A small bilateral filter uses the unlit colour pass to preserve
    # type outlines. This also works on CPU builds without OIDN.
    scene.use_nodes = True
    scene.view_layers[0].use_pass_diffuse_color = True
    tree = scene.node_tree
    source = tree.nodes.get('Render Layers')
    output = tree.nodes.get('Composite')
    output.location = (520, 200)
    denoise = tree.nodes.new('CompositorNodeBilateralblur')
    denoise.location = (10, 200)
    denoise.sigma_color = .016
    denoise.sigma_space = 1.15
    tree.links.new(source.outputs['Image'], denoise.inputs['Image'])
    tree.links.new(source.outputs['DiffCol'], denoise.inputs['Determinator'])
    tree.links.new(denoise.outputs['Image'], output.inputs['Image'])
    for label, cam in cameras.items():
        if '--single' in sys.argv and label != 'East':
            continue
        scene.camera = cam
        scene.render.filepath = str(folder / ('Final_' + label + '.png'))
        bpy.ops.render.render(write_still=True)


def check_geometry(extension):
    reset()
    filename = str(path.with_suffix('.' + extension))
    if extension == 'glb':
        bpy.ops.import_scene.gltf(filepath=filename)
    else:
        bpy.ops.import_scene.fbx(filepath=filename, use_anim=False, colors_type='SRGB')
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert objects and (extension == 'glb' or len(objects) == 1)
    count = sum(len(o.data.polygons) for o in objects)
    assert count == triangles, (extension, count, triangles)
    assert all(o.data.color_attributes and o.data.uv_layers for o in objects), extension
    assert {m.name for o in objects for m in o.data.materials} == set(materials), extension
    assert all(abs(x - y) < .002 for a, b in zip(bbox, bounds(objects)) for x, y in zip(a, b)), bounds(objects)
    if open_towers and name == 'SM_Bell_Road':
        from runpy import run_path
        def world_triangles():
            for obj in objects:
                matrix = obj.matrix_world.copy()
                points = [tuple(matrix @ v.co) for v in obj.data.vertices]
                for face in obj.data.polygons:
                    yield [points[i] for i in face.vertices]
        check = run_path(str(Path(__file__).with_name('road72_test.py')))['check_street']
        check(world_triangles(), works=open_works, cinema=open_cinema, salt=open_salt)
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))


def export():
    """Export the active Blender asset, then audit both formats."""
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)

    # glTF multiplies COLOR_0 by the base map automatically. Strip Blender's
    # explicit multiply for export and keep the untouched nodes in the blend.
    for key, m in palette.items():
        tree = m.node_tree
        p = tree.nodes.get('Principled BSDF')
        tex = tree.nodes.get('Bell')
        if tex:
            tree.links.new(tex.outputs['Color'], p.inputs['Base Color'])
            if materials[key]['light']:
                tree.links.new(tex.outputs['Color'], p.inputs['Emission Color'])
        elif materials[key]['light']:
            # glTF does not define a vertex-coloured emissive attribute.
            # Avoid a constant white emissive wash on painted lamp geometry.
            p.inputs['Emission Strength'].default_value = 0
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')), export_format='GLB', use_selection=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_animations=False)
    with path.with_suffix('.glb').open('rb') as f:
        f.seek(12)
        size, kind = struct.unpack('<I4s', f.read(8))
        assert kind == b'JSON'
        doc = json.loads(f.read(size))
    for entry in doc['materials']:
        spec = materials[entry['name']]
        if spec['texture']:
            assert entry['pbrMetallicRoughness']['baseColorTexture'], entry
        if spec['alpha'] or spec['opacity'] < 1:
            assert entry.get('alphaMode') in ('MASK', 'BLEND'), entry
    assert all('COLOR_0' in p['attributes'] for m in doc['meshes'] for p in m['primitives'])
    bpy.ops.object.join()
    merged = bpy.context.active_object
    merged.name = merged.data.name = name
    assert merged.data.color_attributes.get('Paint')
    assert len(merged.data.materials) == len(materials)
    bpy.ops.export_scene.fbx(filepath=str(path.with_suffix('.fbx')), use_selection=True, object_types={'MESH'},
                             apply_unit_scale=True, apply_scale_options='FBX_SCALE_NONE', axis_forward='-Y',
                             axis_up='Z', mesh_smooth_type='FACE', colors_type='SRGB', path_mode='STRIP',
                             bake_anim=False, add_leaf_bones=False)
    check_geometry('fbx')
    check_geometry('glb')


scene = reset()
assemble()
palette = {key: setup_material(key, params) for key, params in materials.items()}
objects = [mesh(section, key, group) for (section,key), group in parts.items()]
cameras = studio()
names = {key: cam.name for key, cam in cameras.items()}
bpy.context.view_layer.update()
bbox = bounds(objects)
dims = [round(b - a, 4) for a, b in zip(*bbox)]
assert 350 < dims[0] < 390 and 130 < dims[1] < 160 and 95 < dims[2] < 200, bbox
triangles = sum(len(o.data.polygons) for o in objects)
export()
report = {name: dict(dimensions_m=dims, bounds_m=bbox, triangles=triangles, materials=materials,
                     three_origin_xyz=origin, floor_z_m=0, axis='Blender XYZ = game X, -Z, Y relative to origin',
                     sources=dict(stats), east_steps_open='--steps' in sys.argv, open_towers=open_towers,
                     stops={'East Steps':[70,-1.78,0], 'West Pier':[-80,-22.9,0]},
                     versions=dict(blender=bpy.app.version_string))}
if open_works:
    report[name]['works_ue_cm'] = [-8300, 0, 0]
    report[name]['fbx_sha256'] = hashlib.sha256(path.with_suffix('.fbx').read_bytes()).hexdigest()
if open_cinema:
    report[name]['cinema_ue_cm'] = [-9700,-2500,0]
if open_salt:
    report[name]['salt_ue_cm'] = [-6900, -2500, 0]
    report[name]['salt_opening_cm'] = [300, 310]
    report[name]['salt_shell_sha256'] = hashlib.sha256((base / 'SaltShell.json').read_bytes()).hexdigest()
    report[name]['map_sha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                                   for p in out.glob('T_Bell_*.png')}
(out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')

if '--preview' in sys.argv:
    bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
    scene = bpy.context.scene
    render_preview({key: bpy.data.objects[title] for key, title in names.items()})


if open_works and not open_cinema:
    # One independent leaf, duplicated and driven by the proximity sensor
    # in Works75.h. A thin sheet keeps the view through the glass legible.
    scene = reset()
    out = base / 'WorksGate'
    out.mkdir(exist_ok=True)
    name = 'SM_Works_Gate'
    path = out / name
    materials, parts, stats = {}, {}, Counter()
    section = 'Gate'
    glass = finish('Glass', .17, prefix='WG_')
    materials[glass].update(opacity=.14, double_sided=True)
    rail = finish('Alloy', .31, .61, prefix='WG_')
    led = finish('Pilot', .37, .1, 2.6, prefix='WG_')
    panel(glass, 'b8ecff', 0, 0, 1.55, 1.307, 3.065, 0, 1, (0,0,1,1))
    for side in both:
        box(rail, 'b88948', side*.65, 0, 1.55, .049, .058, 3.091)
        for z in (.228, 1.042, 2.813):
            for face in both:
                box(rail, '815237', side*.65, face*.03, z, .022, .004, .021)
    for z in (.095, 1.042, 3.032):
        box(rail, '203038', 0, 0, z, 1.34, .069, .17 if z<1 else .097)
    for j in range(-3,4):
        box(led, '65ead9', j*.159, 0, 1.171, .112, .021, .024)
    for params in materials.values():
        params['colors_srgb'] = sorted(params['colors_srgb'])
    palette = {key: setup_material(key, params) for key, params in materials.items()}
    objects = [mesh(section, key, group) for (section,key), group in parts.items()]
    bpy.context.view_layer.update()
    bbox = bounds(objects)
    dims = [round(b - a, 4) for a, b in zip(*bbox)]
    triangles = sum(len(o.data.polygons) for o in objects)
    export()
    report = {name: dict(dimensions_m=dims, bounds_m=bbox, triangles=triangles, materials=materials,
                         three_origin_xyz=[0,0,0], floor_z_m=0, sources=dict(stats),
                         axis='Blender XYZ = game X, -Z, Y relative to origin',
                         slide_cm=135.6, center_cm=67.5, depth_cm=12, versions=dict(blender=bpy.app.version_string))}
    (out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
