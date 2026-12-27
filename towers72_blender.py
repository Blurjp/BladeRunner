"""Furnished North Post & Salt Market. Blender 4.3.
node towers72_export.mjs /tmp/Deck72
blender -b -t 4 --python-exit-code 1 -P towers72_blender.py -- /tmp/Deck72 [--preview]
Optional group arguments: Rooms Cabin Gate. Defaults to all three.
The native scene places the separate cars, gates, collision and East Span.
"""
from array import array
from pathlib import Path
import json
import struct
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


args = sys.argv[sys.argv.index('--') + 1:]
base = Path(args[0]).resolve()
models = {'Rooms': 'SM_Tower_Rooms', 'Cabin': 'SM_Cabin72', 'Gate': 'SM_Gate72'}
selected = [s for s in args[1:] if not s.startswith('--')]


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
        tex.name = 'PaintMap'
        tex.extension = 'REPEAT' if spec['repeat'] else 'EXTEND'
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
        if spec.get('bump'):
            bump = nodes.new('ShaderNodeBump')
            bump.location = (-410, -130)
            bump.inputs['Strength'].default_value = .26
            bump.inputs['Distance'].default_value = min(abs(spec['bump']), .001)
            link(tex.outputs['Color'], bump.inputs['Height'])
            link(bump.outputs['Normal'], p.inputs['Normal'])
    link(color, p.inputs['Base Color'])
    if spec['light']:
        link(color, p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = spec['power']
    return m


def mesh(r):
    m = bpy.data.meshes.new(r['name'])
    ix = r['tri']
    m.from_pydata(r['xyz'], [], list(zip(ix[::3], ix[1::3], ix[2::3])))
    m.update()
    assert not m.validate(verbose=True), 'Invalid geometry in ' + m.name
    assert len(m.vertices) == len(r['n']) == len(r['uv']) == len(r['clr'])
    m.materials.append(palette[r['mat']])
    paint = m.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
    paint.data.foreach_set('color', array('f', (s for c in r['clr'] for s in (*c, 1.0))))
    coords = m.uv_layers.new(name='UVMap')
    coords.data.foreach_set('uv', array('f', (v for i in ix for v in r['uv'][i])))
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    m.normals_split_custom_set_from_vertices(r['n'])
    o = bpy.data.objects.new(r['name'], m)
    scene.collection.objects.link(o)
    return o


def bounds(parts):
    points = [o.matrix_world @ Vector(v) for o in parts for v in o.bound_box]
    return [[round(op(v[j] for v in points), 5) for j in range(3)] for op in (min, max)]


def world(x, y, z):
    return Vector((x - origin[0], origin[2] - z, y - origin[1]))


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


def studio():
    scene.world = bpy.data.worlds.new('The East Span / Blue hour')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.037, .074, .113, 1)
    bg.inputs['Strength'].default_value = .32
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.cycles.max_bounces = 5
    scene.cycles.transparent_max_bounces = 10
    scene.cycles.use_denoising = False
    scene.cycles.sample_clamp_indirect = 2.4
    scene.cycles.sample_clamp_direct = 12.0
    scene.render.resolution_x, scene.render.resolution_y = (1920, 1080)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = f'//{label_name}_Still.png'
    scene.view_settings.view_transform = 'AgX'
    if label_name != 'Rooms':
        scene.render.resolution_x, scene.render.resolution_y = 1280, 1440
        area('Street', (.76, 2.42, -2.68), (0, 1.43, 0), 2.31, 119, (.39, .66, .99))
        area('Gold', (-1.92, 1.55, -2), (0, 1.36, 0), 1.85, 75, (1, .59, .37))
        if label_name == 'Cabin':
            for x in (-.658, .658):
                area('Opal', (x, 2.699, -.08), (x*.7, 1.03, 0), .86, 28, (1, .77, .53))
            return {
                'Car': camera('01 / Cross at Level 02', (.22, 1.62, -2.718), (0, 1.35, 0), 24),
                'Rail': camera('02 / Grip rail', (-.91, 1.52, -.89), (.283, 1.58, .86), 37),
            }
        return {'Leaf': camera('01 / Sliding leaf', (.41, 1.46, -3.49), (0, 1.395, 0), 39)}
    for side in (-1, 1):
        accent = (1, .51, .24) if side > 0 else (.27, .85, .96)
        area('Street', (17, 7.4, 8*side), (17, 4.1, 13*side), 7.2, 830, (.41, .66, .98))
        area('Arcade', (17, 3.7, 11.9*side), (17, 1.7, 13*side), 3.8, 247, accent)
        area('Entrance', (17, 3.1, 13.1*side), (17, .8, 17*side), 2.4, 101, (.84, .81, .67))
        area('Landing', (17, 3.2, 18*side), (17, 1.3, 16*side), 2.3, 108, accent)
        for x in (13.2, 20.8):
            area('Display', (x, 2.84, 14.4*side), (x, .7, 14*side), 1.7, 94, (1, .63, .36))
            area('Canopy', (x, 3.6, 11.4*side), (x, 1.1, 13.8*side), 2.15, 183, (1, .68, .41))
        for floor in (9.255, 13.805, 18.355):
            area('Dawn', (17, floor+2.8, 11*side), (17, floor+1, 16*side), 5.3, 487, (.34, .66, 1))
            area('Aisle', (17, floor+3.4, 15*side), (17, floor+1, 17*side), 2.5, 154, accent)
            for x in (13.4, 20.6):
                area('Desk', (x, floor+2.69, 16*side), (x, floor+.6, 17*side), 1.3, 81, (1, .65, .36))
                area('Window', (x, floor+2.86, 13.6*side), (x, floor+.2, 14*side), 1.4, 59, accent)
    return {
        'North': camera('01 / North Post', (19.3, 1.83, 2.1), (17, 3.4, 12.38), 22),
        'South': camera('02 / Salt Market', (15.31, 1.72, -4.1), (17, 3.3, -12.38), 18),
        'Hall': camera('03 / Lift approach', (17.65, 1.92, 11.98), (16.7, 1.68, 17.6), 18),
        'Exchange': camera('04 / The Exchange', (16.36, 15.51, 12.77), (20.14, 15.02, 16.74), 19),
        'Terrace': camera('05 / Salt Terrace', (18.46, 20.06, -16.57), (13.85, 19.34, -13.77), 23),
    }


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
    draft = '--draft' in args
    scene.render.resolution_percentage = 28 if draft else 60
    scene.cycles.samples = 4 if draft else 26
    scene.cycles.max_bounces = 3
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
        scene.camera = cam
        scene.render.filepath = str(folder / f'{label_name}_{label}.png')
        bpy.ops.render.render(write_still=True)


def check_passages(objects, extension):
    """Probe the actual re-imported surfaces, including glass and small props."""
    vertices, triangles = [], []
    for obj in objects:
        base_index = len(vertices)
        vertices.extend(obj.matrix_world @ p.co for p in obj.data.vertices)
        triangles.extend(tuple(i+base_index for i in p.vertices) for p in obj.data.polygons)
    mesh_tree = BVHTree.FromPolygons(vertices, triangles, all_triangles=True)
    del vertices, triangles
    def clear(x, y, z, direction, length):
        hit = mesh_tree.ray_cast((x, y, z), direction, length)
        assert hit[0] is None, (extension, 'obstruction', (x, y, z), direction, hit[0])
    if label_name == 'Cabin':
        # Clear leaf pocket, sill-to-lintel opening and walkable core.
        for x in range(-12, 13):
            for y in (1.422, 1.46, 1.494):
                clear(x*.1, y, .001, (0, 0, 1), 2.777)
        for x in range(-13, 14):
            for z in (.01, .92, 1.64, 2.63, 2.776):
                clear(x*.072, 1.53, z, (0, -1, 0), .239)
            for y in range(-9, 14):
                clear(x*.072, .1*y, .011, (0, 0, 1), 2.66)
                hit = mesh_tree.ray_cast((x*.072, .1*y, .011), (0, 0, -1), .015)
                assert hit[0] is not None, ('car floor', x, y)
        print(name, extension, 'leaf pocket and interior clear')
        return
    heights = src['meta']['floors_cm']
    assert heights == [0, 910, 1365, 1820]
    for sign in (-1, 1):
        # No floors, even a paper-thin proxy, across the vertical car bore.
        for xi in range(-14, 15):
            for zi in range(-14, 16):
                clear(.101*xi, sign*(20+zi*.1), -.14, (0, 0, 1), 22.49)
        for level, height in enumerate(heights):
            h = height/100
            for i in range(-12, 13):
                x = i/12 * (1.498 if level == 0 else 1.23)
                start = (10, 12.52, .01, 12.52)[level]
                for j in range(14):
                    z = h + .06 + .207*j
                    # Allow no obstruction across the entrance, deck or aisle.
                    clear(x, sign*start, z, (0, sign, 0), 18.3-start)
                    clear(i*.078, 18.3*sign, z, (0, sign, 0), 3.26)
                for depth in (12.31, 13.38, 14.7, 15.7, 16.9, 17.98):
                    # Test slab continuity from below the floor trim.
                    hit = mesh_tree.ray_cast((x, sign*depth, h-.0025), (0, 0, 1), .005)
                    assert hit[0] is not None, (extension, 'floor gap', x, sign*depth, h)
            if level in (1, 3):
                # Closed upper frontage including the nearly transparent centre pane.
                hit = mesh_tree.ray_cast((0, sign*12.94, h+1.62), (0, -sign, 0), .85)
                assert hit[0] is not None, (extension, 'unguarded front', sign, level)
    for room in src['meta']['contacts_cm']:
        for key in ('stand', 'actor', 'inspect'):
            x, y = room[key]
            clear(x/100, -y/100, heights[room['floor']]/100+.045, (0, 0, 1), 1.91)
    print(name, extension, '2 lobbies, 2 wells, 8 landing openings and 18 positions clear')


def check_geometry(extension):
    reset()
    filename = str(path.with_suffix('.' + extension))
    if extension == 'glb':
        bpy.ops.import_scene.gltf(filepath=filename)
    else:
        bpy.ops.import_scene.fbx(filepath=filename, use_anim=False, colors_type='SRGB')
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert len(objects) == 1, (extension, len(objects))
    count = sum(len(o.data.polygons) for o in objects)
    assert count == triangles, (extension, count, triangles)
    assert all(o.data.color_attributes and o.data.uv_layers for o in objects), extension
    assert {m.name for o in objects for m in o.data.materials} == set(materials), extension
    assert all(abs(x - y) < .002 for a, b in zip(bbox, bounds(objects)) for x, y in zip(a, b)), bounds(objects)
    if label_name != 'Gate':
        check_passages(objects, extension)
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))


for label_name in selected or models:
    name = models[label_name]
    out = base / label_name
    src = json.loads((base / (label_name + '.json')).read_text())
    assert src['model'] == name and src['label'] == label_name
    path = out / name
    origin = src['origin']
    materials = src['mats']
    scene = reset()
    palette = {key: setup_material(key, params) for key, params in materials.items()}
    objects = [mesh(r) for r in src['rows']]
    cameras = studio()
    set_view(next(iter(cameras.values())))
    bpy.context.view_layer.update()
    bbox = bounds(objects)
    dims = [round(b - a, 4) for a, b in zip(*bbox)]
    if label_name == 'Rooms':
        assert 12.86 < dims[0] < 12.91 and 43.42 < dims[1] < 43.51 and 39 < dims[2] < 41, bbox
    elif label_name == 'Cabin':
        assert 2.55 < dims[0] < 2.6 and 2.83 < dims[1] < 2.84 and 3.05 < dims[2] < 3.08, bbox
        assert abs(bbox[1][1] - 1.50) < .0001 and abs(bbox[0][1] + 1.334) < .0001, bbox
    else:
        assert dims == [.94, .062, 2.77] and bbox[0][2] == 0, bbox
        assert all(abs(x+y) < .0001 for x, y in list(zip(*bbox))[:2]), bbox
    triangles = sum(len(o.data.polygons) for o in objects)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)
    if '--draft' in args:
        render_preview(cameras)
        continue

    # glTF multiplies COLOR_0 by the base map automatically. Strip Blender's
    # explicit multiply for export and keep the untouched nodes in the blend.
    for key, m in palette.items():
        tree = m.node_tree
        p = tree.nodes.get('Principled BSDF')
        for item in tuple(p.inputs['Base Color'].links):
            tree.links.remove(item)
        p.inputs['Base Color'].default_value = (1, 1, 1, 1)
        tex = tree.nodes.get('PaintMap')
        if tex:
            # A scalar height texture is not a tangent-space normal. Some
            # exporters silently reinterpret grayscale heights as RGB normals.
            for item in tuple(p.inputs['Normal'].links):
                tree.links.remove(item)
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
    bpy.ops.object.join()
    merged = bpy.context.active_object
    merged.name = merged.data.name = name
    assert merged.data.color_attributes.get('Paint')
    assert len(merged.data.materials) == len(materials)
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')), export_format='GLB', use_selection=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_animations=False)
    with path.with_suffix('.glb').open('rb') as f:
        f.seek(12)
        size, kind = struct.unpack('<I4s', f.read(8))
        assert kind == b'JSON'
        doc = json.loads(f.read(size))
    for entry in doc['materials']:
        spec = materials[entry['name']]
        assert 'normalTexture' not in entry, entry
        if spec['texture']:
            assert entry['pbrMetallicRoughness']['baseColorTexture'], entry
        if spec['alpha'] or spec['opacity'] < 1:
            assert entry.get('alphaMode') in ('MASK', 'BLEND'), entry
    assert all('COLOR_0' in p['attributes'] for m in doc['meshes'] for p in m['primitives'])
    bpy.ops.export_scene.fbx(filepath=str(path.with_suffix('.fbx')), use_selection=True, object_types={'MESH'},
                             apply_unit_scale=True, apply_scale_options='FBX_SCALE_NONE', axis_forward='-Y',
                             axis_up='Z', mesh_smooth_type='FACE', colors_type='SRGB', path_mode='STRIP',
                             bake_anim=False, add_leaf_bones=False)
    check_geometry('fbx')
    check_geometry('glb')
    report = {name: dict(dimensions_m=dims, bounds_m=bbox, triangles=triangles, materials=materials,
                         three_origin_xyz=origin, floor_z_m=0, axis='Blender XYZ = game X, -Z, Y relative to origin',
                         sources=src['stats'], versions=dict(three=src['three'], node=src['node'],
                                                            blender=bpy.app.version_string), **src['meta'])}
    (out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
    if '--preview' in args:
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
        scene = bpy.context.scene
        assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
        render_preview({key: cam for key, cam in zip(cameras, sorted(
            (o for o in scene.objects if o.type == 'CAMERA'), key=lambda o: o.name))})
