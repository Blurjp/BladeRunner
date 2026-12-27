"""Blender 4.3: blender -b -P lane68_blender.py -- /tmp/Lane68 [--preview].
Derived from the separate arcade67_blender.py pipeline. Exports a static street and north shop."""
from array import array
from pathlib import Path
import json
import math
import struct
import sys

import bpy
from mathutils import Vector

base = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
out = base / 'Crossing'
name = 'SM_Pearl_Crossing'
src = json.loads((base / (out.name + '.json')).read_text())
path = out / name
origin = src['origin']
materials = src['mats']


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
        tex.name = 'Pearl'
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
    scene.world = bpy.data.worlds.new("Before sunrise")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.026, .053, .09, 1)
    bg.inputs['Strength'].default_value = .29
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 96
    scene.cycles.max_bounces = 6
    scene.cycles.transparent_max_bounces = 10
    scene.cycles.use_denoising = False  # Works in Blender builds without OpenImageDenoise.
    scene.cycles.sample_clamp_indirect = 3.0
    scene.cycles.sample_clamp_direct = 12.0
    scene.render.resolution_x, scene.render.resolution_y = 1600, 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = '//Pearl_Still.png'
    scene.view_settings.view_transform = 'AgX'
    area('Wet asphalt', (29, 8.2, 4), (27, .14, -.4), 8, 1320, (.28, .54, 1))
    area('Signal', (22.47, 5.17, -7.17), (23.3, .18, -6.2), 1.09, 425, (.19, .85, 1))
    area('Streetlight', (31.53, 5.17, -7.17), (30, .31, -6.42), 1.12, 527, (1, .56, .22))
    area('Blue hour', (23.1, 8, -6.8), (27, 2, -12.5), 5, 875, (.27, .43, 1))
    area('Pearl violet', (26.9, 3.12, -11.49), (27, .18, -10.1), 3.92, 167, (.6, .34, 1))
    for x in (24.55, 29.51):
        area('Machine lights', (x, 2.76, -13.91), (x, .5, -13.63), 1.97, 70, (.42, .78, 1))
        area('Bench', (x, 2.89, -16.16), (x, 1.28, -17.64), 1.32, 76, (1, .65, .36))
    area('Window spill', (27, 2.13, -12.13), (26.8, 1.29, -16.5), 1.71, 115, (.28, .66, 1))
    area('Sign wash', (27.7, 4.81, -9.93), (28.12, 3.57, -12.5), 2.14, 89, (.73,.42,1))
    cameras = {
        'Front': camera('01 • Last service', (25.5, .765, .914), (27.3, 1.07, -12.1), 34),
        'Clerk': camera('02 • Pearl Laundry', (24.76, 1.855, -15.18), (24.56, 1.946, -17.4), 22.2),
        'Aisle': camera('03 • Before dawn', (27.01, 1.517, -12.9), (27.07, 1.588, -17.81), 17.8),
    }
    set_view(cameras['Front'])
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
    scene.render.resolution_percentage = 72
    scene.cycles.samples = 16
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
        scene.render.filepath = str(folder / ('Pearl_' + label + '.png'))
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
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))


scene = reset()
palette = {key: setup_material(key, params) for key, params in materials.items()}
objects = [mesh(r) for r in src['rows']]
cameras = studio()
names = {key: cam.name for key, cam in cameras.items()}
bpy.context.view_layer.update()
bbox = bounds(objects)
dims = [round(b - a, 4) for a, b in zip(*bbox)]
assert 9.98 <= dims[0] <= 10.02 and 27.49 <= dims[1] <= 27.55 and 9 < dims[2] < 9.5, bbox
triangles = sum(len(o.data.polygons) for o in objects)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)

# glTF multiplies COLOR_0 by the base map automatically. Strip Blender's
# explicit multiply for export and keep the untouched nodes in the blend.
for key, m in palette.items():
    tree = m.node_tree
    p = tree.nodes.get('Principled BSDF')
    tex = tree.nodes.get('Pearl')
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
report = {name: dict(dimensions_m=dims, bounds_m=bbox, triangles=triangles, materials=materials,
                     three_origin_xyz=origin, floor_z_m=0, axis='Blender XYZ = game X, -Z, Y relative to origin',
                     sources=src['stats'], versions=dict(three=src['three'], chromium=src['chromium'],
                                                        blender=bpy.app.version_string))}
(out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')

if '--preview' in sys.argv:
    bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
    scene = bpy.context.scene
    render_preview({key: bpy.data.objects[title] for key, title in names.items()})
