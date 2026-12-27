"""Build the editable Miles Vega portrait, FBX and GLB.
Blender 4.3, using the geometry from vega77_export.mjs.
node vega77_export.mjs Gannet67
blender -b --python-exit-code 1 -P vega77_blender.py -- Gannet67 --preview
Use --wind-only to exercise an existing packed blend without re-exporting.
"""
from array import array
from pathlib import Path
import hashlib
import json
import zlib
import struct
import sys

import bpy
from mathutils import Vector


args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
paths = [s for s in args if not s.startswith('--')]
assert len(paths) <= 1, 'Pass at most one Gannet67 directory'
base = Path(paths[0] if paths else 'Gannet67').resolve()
label_name = 'Miles'
name = 'SM_Miles_Vega'
out = base / label_name


def detail_png(path, image):
    """Expand the staged luma image to a standard RGB PNG without Pillow."""
    w, h = image['width'], image['height']
    assert w == h == 128 and len(image['luma']) == w * h
    pixels = bytes(image['luma'])
    data = bytearray()
    for j in range(h):
        data.append(0)
        for v in pixels[j*w:(j+1)*w]:
            data.extend((v, v, v))

    def chunk(kind, blob):
        return struct.pack('>I', len(blob)) + kind + blob + struct.pack('>I', zlib.crc32(kind + blob))

    header = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) +
           chunk(b'IDAT', zlib.compress(bytes(data), 9)) + chunk(b'IEND', b''))
    path.write_bytes(png)


def file_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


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
    if r.get('shapes'):
        o.shape_key_add(name='Basis', from_mix=False)
        for key, values in r['shapes'].items():
            assert len(values) == len(m.vertices)
            shape = o.shape_key_add(name=key, from_mix=False)
            shape.data.foreach_set('co', array('f', (c for xyz in values for c in xyz)))
            driver = shape.driver_add('value').driver
            driver.type = 'AVERAGE'
            var = driver.variables.new()
            var.type = 'SINGLE_PROP'
            var.targets[0].id = performance
            var.targets[0].data_path = f'["{key}"]'
    return o


def control():
    # A single set of sliders drives each part. The GLB retains the
    # per-piece morph targets only, the FBX is a single static mesh.
    ob = bpy.data.objects.new("Performance", None)
    ob.empty_display_size = .07
    scene.collection.objects.link(ob)
    for key in src['meta']['shape_keys']:
        ob[key] = 0.0
        ob.id_properties_ui(key).update(min=0.0, max=1.0, description=f'Miles Vega / {key}')
    return ob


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
    scene.world = bpy.data.worlds.new('Low Tide / Projection booth')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.024, .064, .114, 1)
    bg.inputs['Strength'].default_value = .32
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.cycles.max_bounces = 5
    scene.cycles.transparent_max_bounces = 10
    scene.cycles.use_denoising = False
    scene.cycles.sample_clamp_indirect = 2.4
    scene.cycles.sample_clamp_direct = 12.0
    scene.render.resolution_x, scene.render.resolution_y = 1280, 1600
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = f'//{label_name}_Still.png'
    scene.view_settings.view_transform = 'AgX'
    eye = src['meta']['eye_height_m']
    side = 1
    target = (0, eye-.11, .04)
    area('Work lamp', (side*.84, eye+.48, 1.1), target, .82, 54, (1, .78, .61))
    area('Window', (-side*1.35, eye+.2, .84), target, 1.09, 34, (.38, .74, 1))
    area('Street rim', (-side*.53, eye+.23, -.66), target, .43, 42, (.42, .73, 1))
    area('Low bounce', (side*.52, .35, 1.3), (0, .62, 0), .9, 14, (1, .58, .34))
    area('Catchlight', (.05, eye+.32, 1.28), target, .26, 4, (1, .96, .81))
    return {
        'Portrait': camera('01 / ' + label_name, (side*.225, eye+.023, 1.28), target, 75),
        'Wardrobe': camera('02 / Work clothes', (-side*.71, 1.08, 3.21), (0, .91, 0), 53),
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
    folder = out
    folder.mkdir(exist_ok=True)
    draft = '--draft' in args
    scene.render.resolution_percentage = 28 if draft else 66
    scene.cycles.samples = 4 if draft else 20
    scene.cycles.max_bounces = 3
    if not scene.use_nodes:
        setup_compositor()
    for label, cam in cameras.items():
        scene.camera = cam
        scene.render.filepath = str(folder / f'{label_name}_{label}.png')
        bpy.ops.render.render(write_still=True)


def setup_compositor():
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


def preview_wind():
    # Use the saved drivers themselves, never the transient source objects.
    face = scene.objects['Performance']
    weights = dict(Wind=1.0, Doubt=.36, Acknowledge=.11, Vowel=.22)
    for key, value in weights.items():
        face[key] = value
    face.update_tag()
    bpy.context.view_layer.update()
    driven = [o.data.shape_keys for o in scene.objects if o.type == 'MESH' and o.data.shape_keys]
    for key in face.keys():
        active = [d.key_blocks[key] for d in driven if key in d.key_blocks]
        assert active and all(abs(k.value - weights.get(key, 0)) < .0001 for k in active), key
    print('Verified saved Performance drivers on', len(driven), 'parts')
    cam = camera('03 / Hand winding', (.88, 1.59, 1.87), (-.013, 1.41, .12), 61)
    render_preview({'Wind': cam})


def check_geometry(extension):
    reset()
    filename = str(path.with_suffix('.' + extension))
    if extension == 'glb':
        bpy.ops.import_scene.gltf(filepath=filename)
    else:
        bpy.ops.import_scene.fbx(filepath=filename, use_anim=False, colors_type='SRGB')
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert objects and (extension == 'glb' or len(objects) == 1)
    if extension == 'glb':
        assert {k.name for o in objects if o.data.shape_keys for k in o.data.shape_keys.key_blocks[1:]} == set(src['meta']['shape_keys'])
    count = sum(len(o.data.polygons) for o in objects)
    assert count == triangles, (extension, count, triangles)
    assert all(o.data.color_attributes and o.data.uv_layers for o in objects), extension
    assert {m.name for o in objects for m in o.data.materials} == set(materials), extension
    assert all(abs(x - y) < .002 for a, b in zip(bbox, bounds(objects)) for x, y in zip(a, b)), bounds(objects)
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))


if '--wind-only' in args:
    bpy.ops.wm.open_mainfile(filepath=str(out / (name + '.blend')))
    scene = bpy.context.scene
    origin = (0, 0, 0)
    preview_wind()
    sys.exit(0)
src = json.loads((base / (label_name + '.json')).read_text(encoding='utf-8'))
assert src['model'] == name and src['label'] == label_name
path = out / name
origin = src['origin']
materials = src['mats']
assert origin == [0, 0, 0] and src['meta']['forward_ue'] == [0, 1, 0]
assert src['meta']['shape_keys'] == ['Vowel', 'Blink', 'Doubt', 'Screen', 'Wind', 'Acknowledge']
assert set(materials) == {'MV_Skin', 'MV_Hair', 'MV_Eyes', 'MV_Twill', 'MV_Polished_fittings'}
textures = {f'T_Miles_{i:02d}.png' for i in range(1, 5)}
assert set(src['images']) == textures == {m['texture'] for m in materials.values() if m['texture']}
out.mkdir(parents=True, exist_ok=True)
for key, im in src.pop('images').items():
    detail_png(out / key, im)
scene = reset()
palette = {key: setup_material(key, params) for key, params in materials.items()}
performance = control()
objects = [mesh(r) for r in src['rows']]
cameras = studio()
set_view(next(iter(cameras.values())))
bpy.context.view_layer.update()
bbox = bounds(objects)
dims = [round(b - a, 4) for a, b in zip(*bbox)]
assert .58 < dims[0] < .69 and .32 < dims[1] < .43 and 1.80 < dims[2] < 1.85, bbox
assert abs(bbox[0][2]) < .001 and bbox[1][2] > src['meta']['eye_height_m'], bbox
triangles = sum(len(o.data.polygons) for o in objects)
vertices = sum(len(o.data.vertices) for o in objects)
assert len(objects) == 38 and 96000 < triangles < 99000 and 54000 < vertices < 57000
assert abs(src['meta']['eye_height_m'] - 1.672) < .001
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)

# Check each custom property drives the corresponding targets. Drivers
# stay in the saved project and are detached from the export-only copy.
checked = []
for key in src['meta']['shape_keys']:
    performance[key] = .74
    performance.update_tag()
    bpy.context.view_layer.update()
    driven = [o.data.shape_keys.key_blocks[key] for o in objects if o.data.shape_keys and
              key in o.data.shape_keys.key_blocks]
    assert driven and all(abs(d.value-.74)<.00001 for d in driven), (key, [d.value for d in driven])
    performance[key] = 0.0
    performance.update_tag()
    bpy.context.view_layer.update()
    assert all(abs(d.value)<.00001 for d in driven)
    checked.extend(driven)
for d in checked:
    d.driver_remove('value')
print('Checked all six Miles performance controls')
# glTF multiplies COLOR_0 by the base map automatically. Strip Blender's
# explicit multiply for export and keep the untouched nodes in the blend.
for key, m in palette.items():
    tree = m.node_tree
    p = tree.nodes.get('Principled BSDF')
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
bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')), export_format='GLB', use_selection=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_animations=False, export_morph=True)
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
assert set(src['meta']['shape_keys']) == {key for m in doc['meshes'] for key in m.get('extras', {}).get('targetNames', [])}
for o in objects:
    if o.data.shape_keys:
        o.shape_key_clear()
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
report = {name: dict(dimensions_m=dims, bounds_m=bbox, triangles=triangles, vertices=vertices,
                     materials=materials, fbx_sha256=file_hash(path.with_suffix('.fbx')),
                     map_sha256={t: file_hash(out / t) for t in sorted(textures)},
                     three_origin_xyz=origin, floor_z_m=0, axis='Blender XYZ = game X, -Z, Y relative to origin',
                     sources=src['stats'], versions=dict(three=src['three'], node=src['node'],
                                                        blender=bpy.app.version_string), **src['meta'])}
# Reload the source even on headless builds. The Unreal import reads the
# manifest only after round trips, pose sliders and packed art all pass.
bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
scene = bpy.context.scene
assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
loaded = [o for o in scene.objects if o.type == 'MESH']
assert len(loaded) == 38
assert sum(len(o.data.polygons) for o in loaded) == triangles
assert sum(len(o.data.vertices) for o in loaded) == vertices
face = scene.objects['Performance']
for key in src['meta']['shape_keys']:
    targets = [o.data.shape_keys.key_blocks[key] for o in loaded if o.data.shape_keys and
               key in o.data.shape_keys.key_blocks]
    assert targets, key
    for value in (.65, 0.0):
        face[key] = value
        face.update_tag()
        bpy.context.view_layer.update()
        assert all(abs(t.value - value) < 1e-5 for t in targets), key
if '--preview' in args:
    saved = sorted((o for o in scene.objects if o.type == 'CAMERA'), key=lambda o: o.name)
    assert len(saved) == 2
    render_preview(dict(zip(('Portrait', 'Wardrobe'), saved)))
    preview_wind()
(out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print('Verified', name, vertices, 'vertices,', triangles, 'triangles,', len(materials), 'material slots')
