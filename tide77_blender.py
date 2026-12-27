"""Low Tide Cinema. Blender 4.3.2 with the bundled FBX and glTF exporters.
node tide77_export.mjs Gannet67
blender -b -t 4 --python-exit-code 1 -P tide77_blender.py -- Gannet67 [--preview]
Reimports both exports to validate UVs, coordinates, dimensions and access.
Runtime actors provide the gates, projection cone, reel fronts, moving seat,
second ticket and projectionist. The four base material images are packed.
"""
from array import array
from pathlib import Path
import json
import hashlib
import struct
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
base = Path(next((a for a in args if not a.startswith('--')), 'Gannet67')).resolve()
models = {'Cinema': 'SM_Low_Tide'}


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
    scene.world = bpy.data.worlds.new('Low Tide Cinema / Midnight')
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
    def local(x, y, z):
        return (origin[0]+x, origin[1]+y, origin[2]-z)
    area('Street', local(2.5, 6.4, -5), local(0, 2.7, 0), 8.2, 1130, (.35, .68, .98))
    area('Entrance', local(0, 3.34, -1.08), local(0, 1.1, .52), 2.04, 126, (.38, .95, .95))
    for x in (-4, 0, 4):
        area('Pendant', local(x, 2.93, 3.85), local(x, 1.23, 4.61), 1.98, 114, (1., .62, .31))
        area('Backlight', local(x, 3.1, 5.94), local(x, 1.52, 4.59), 1.65, 86, (.21, .78, .98))
        area('Counter', local(x, 2.14, 2.71), local(x, 1.16, 4.52), 1.09, 29, (1., .81, .56))
        area('Arc light', local(x, 5.77, 3.1), local(x, 2.5, 6.49), 2.93, 175, (.27, .61, .85))
    area('Film spill', local(4, 1.85, 4.44), local(4, .6, 2.65), 1.71, 30, (.48, .9, .96))
    views = {'Interior': camera('01 / The house light', local(1.38, 1.65, .61), local(.72, 1.91, 4.92), 12.3),
             'Street': camera('02 / Facade', local(-3.1, 1.69, -11.3), local(.12, 2.88, .51), 23)}
    for i, (key, shot) in enumerate(src['meta']['cameras'].items()):
        eye, target = shot['eye'], shot['target']
        views[key] = camera(f'0{i+3} / {key}', eye, target, 36*(Vector(eye)-Vector(target)).length/(shot['width']+.25))
    return views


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
    """Probe the actual re-imported surfaces, including small props."""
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
    # The lower front of the projector, its floor contact and the frame
    # behind the moving seat remain in the shell. The pivot area must be free.
    clear(6.43, 5.264, .475, (0, 0, 1), .199)
    for x in (-4.34, -3.66):
        clear(x+.155, 4.255, 1.83, (0, 1, 0), .109)
    for view in src['meta']['cameras'].values():
        eye = world(*view['eye'])
        target = world(*view['target'])
        ray = target - eye
        clear(*eye, ray.normalized(), ray.length - .43)
    for i in range(-13, 14):
        for j in range(30):
            clear(i * .1, -.4, .05 + .1 * j, (0, 1, 0), .95)
    for i in range(-60, 61):
        for j in range(5, 39, 3):
            x, y = i*.1, .1*j
            clear(x, y, .024, (0, 0, 1), 2.09)
            hit = mesh_tree.ray_cast((x, y, .002), (0, 0, -1), .004)
            assert hit[0] is not None, ('auditorium floor', x, y)
    for x in (-4, 0, 4):
        for z in (.05, .4, .81):
            hit = mesh_tree.ray_cast((x, 3.25, z), (0, 1, 0), 1.9)
            if z == .81:
                assert hit[0] is not None, ('missing counter', x)
        for i in range(-3, 4):
            for j in range(-2, 3):
                clear(x+i*.1, 5.75+j*.1, .02, (0, 0, 1), 2.09)
    print(name, extension, 'Door opening, auditorium floor, counters, work aisle and ticket booth passed')


def check_plates(objects, extension):
    """Keep edges, facing, UV handedness and offsets for the Unreal swaps."""
    for slot, title in [('LT_Notice_06', 'notice_cm'), ('LT_SilverScreen_07', 'screen_cm')]:
        plate = src['meta'][title]
        x, y, z = plate['center']
        width, height = plate['size']
        corners = set()
        for obj in objects:
            geom = obj.data
            coords = geom.uv_layers.get('UVMap') or geom.uv_layers[0]
            for face in geom.polygons:
                if geom.materials[face.material_index].name != slot:
                    continue
                normal = (obj.matrix_world.to_3x3() @ face.normal).normalized()
                assert normal.y < -.999, (extension, slot, 'facing', normal)
                for i in face.loop_indices:
                    u, v = coords.data[i].uv
                    index = geom.loops[i].vertex_index
                    point = obj.matrix_world @ geom.vertices[index].co
                    expected = Vector((x+(u-.5)*width, -y, z+(v-.5)*height)) / 100
                    assert (point-expected).length < .0005, (extension, slot, point, expected)
                    corners.add((round(u, 4), round(v, 4)))
        assert corners == {(0, 0), (1, 0), (0, 1), (1, 1)}, (extension, slot, corners)


def check_paint():
    sizes = {'T_Cinema_01.png': (2048, 2048), 'T_Cinema_02.png': (1536, 768),
             'T_Cinema_03.png': (512, 202), 'T_Cinema_04.png': (768, 432)}
    meta = src['meta']
    assert meta['ue_anchor_cm'] == [-9700, -2500, 0]
    assert meta['actor_cm'] == [0, -575, 0] and meta['opening_cm'] == [270, 310]
    assert origin == [-70, .155, -12.5]
    assert set(meta['variants']) == {'LT_Notice_06', 'LT_SilverScreen_07'}
    for slot, variants in meta['variants'].items():
        assert len(variants) == 4
        for filename in variants.values():
            sizes[filename] = sizes[materials[slot]['texture']]
    assert meta['atlas_grid'] == [8, 8] and meta['atlas_frame_px'] == [512, 288]
    assert set(meta['atlases']) == {'Full', 'Crop', 'Mask'}
    for filename in meta['atlases'].values():
        sizes[filename] = (4096, 2304)
    assert len(sizes) == 15
    for filename, expected in sizes.items():
        assert Path(filename).name == filename
        with (out / filename).open('rb') as stream:
            header = stream.read(26)
        assert header[:8] == b'\x89PNG\r\n\x1a\n' and header[12:16] == b'IHDR'
        width, height, depth, mode = struct.unpack('>IIBB', header[16:26])
        assert (width, height) == expected and depth == 8 and mode in (2, 6), filename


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
    check_passages(objects, extension)
    check_plates(objects, extension)
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))


for label_name in models:
    name = models[label_name]
    out = base / label_name
    src = json.loads((base / (label_name + '.json')).read_text())
    assert src['model'] == name and src['label'] == label_name
    path = out / name
    origin = src['origin']
    materials = src['mats']
    check_paint()
    scene = reset()
    palette = {key: setup_material(key, params) for key, params in materials.items()}
    objects = [mesh(r) for r in src['rows']]
    cameras = studio()
    set_view(next(iter(cameras.values())))
    bpy.context.view_layer.update()
    bbox = bounds(objects)
    dims = [round(b - a, 4) for a, b in zip(*bbox)]
    assert 13.99 < dims[0] < 14.02 and 8.52 < dims[1] < 8.61 and 6.42 < dims[2] < 6.48, bbox
    assert abs(bbox[1][2]-6.239) < .001
    check_plates(objects, 'source')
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
    report[name]['fbx_sha256'] = hashlib.sha256(path.with_suffix('.fbx').read_bytes()).hexdigest()
    report[name]['map_sha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                                   for p in out.glob('T_*.png')}
    (out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
    if '--preview' in args:
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
        scene = bpy.context.scene
        assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
        render_preview({key: cam for key, cam in zip(cameras, sorted(
            (o for o in scene.objects if o.type == 'CAMERA'), key=lambda o: o.name))})
