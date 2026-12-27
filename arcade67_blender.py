"""Assemble the Gannet Bakery still, export two interchange files and read back both in Blender 4.3."""
from array import array
from pathlib import Path
import json
import math
import struct
import sys

import bpy
from mathutils import Vector

base = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
inez = '--inez' in sys.argv
june = '--june' in sys.argv
if june and inez:
    raise ValueError('Choose one character per export')
actor = 'June Blake' if june else 'Inez Ward' if inez else None
label_name = actor.split()[0] if actor else 'Gannet'
out = base / (label_name if actor else 'Stage')
name = 'SM_' + (actor or 'Gannet Bakery').replace(' ', '_')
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
        tex.name = 'Gannet'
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
    scene.render.filepath = f'//{label_name}_Still.png'
    scene.view_settings.view_transform = 'AgX'
    if actor:
        area('Bread oven', (.85, 2.1, 1.2), (0, 1.48, .08), .6, 53, (1, .68, .46))
        area('From the door', (-1.4, 1.6, .79), (0, 1.22, 0), 1.2, 39, (.29, .61, 1))
        area('Rim', (-.64, 1.89, -.76), (0, 1.43, .05), .5, 43, (1, .72, .46))
        cameras = {
            'Portrait': camera('01 • ' + actor, (.17, 1.58, 1.14), (0, 1.51, .01), 50),
            'Uniform': camera('02 • Work clothes', (.54, 1.14, 4.8), (0, .87, 0), 52),
        }
    else:
        return bakery_studio()
    set_view(cameras['Portrait'])
    return cameras


def bakery_studio():
    area('Across the canal', (29, 7.6, 7.0), (27, 1.2, 12.5), 6.4, 810, (.24, .53, 1))
    area('Amber street lamp', (20, 4.3, 9), (27, 2.8, 12), 3.1, 645, (1, .38, .15))
    area('Window spill', (27, 2.51, 12.06), (27, .1, 10.0), 3.2, 82, (1, .55, .25))
    for x in (24.4, 29.49):
        area('Pendant', (x, 2.49, 16.96), (x, .6, 17.51), .66, 45, (1, .55, .24))
        area('Display', (x, 2.51, 13.86), (x, .43, 13.11), 1.45, 59, (1, .50, .18))
    area('Oven', (29.49, 1.42, 17.29), (29.46, 1.08, 16.03), .53, 23, (1, .19, .03))
    area('Window fill', (27, 2.14, 12.3), (26, 1.16, 17.1), 1.8, 168, (.25, .62, 1))
    area('Stamp fill', (25.25, 2.2, 16.25), (24.48, 1.4, 17.55), .68, 12, (.54, .77, 1))
    area('Aisle', (27, 2.82, 15.71), (27, .4, 16.0), 1.31, 39, (1, .72, .42))
    cameras = {
        'Front': camera('01 • Open at four', (27.46, 1.86, 6.15), (27, 2.15, 12.48), 25.5),
        'Interior': camera('02 • The first batch', (27.1, 1.61, 13.27), (27, 1.52, 17.61), 16.4),
        'Token': camera('03 • The claim', (24.71, 1.66, 15.59), (24.21, 1.54, 17.52), 23.3),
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
    scene.cycles.samples = 18 if actor else 24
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
bpy.context.view_layer.update()
bbox = bounds(objects)
dims = [round(b - a, 4) for a, b in zip(*bbox)]
if actor:
    assert .59 < dims[0] < .8 and .34 < dims[1] < .52 and 1.68 < dims[2] < 1.79 and bbox[0][2] == 0, bbox
else:
    assert 9.98 <= dims[0] <= 10.02 and 9.45 <= dims[1] <= 9.6 and 9 < dims[2] < 9.5, bbox
triangles = sum(len(o.data.polygons) for o in objects)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)
if '--preview' in sys.argv:
    render_preview(cameras)

# glTF multiplies COLOR_0 by the base map automatically. Strip Blender's
# explicit multiply for export and keep the untouched nodes in the blend.
for key, m in palette.items():
    tree = m.node_tree
    p = tree.nodes.get('Principled BSDF')
    tex = tree.nodes.get('Gannet')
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
