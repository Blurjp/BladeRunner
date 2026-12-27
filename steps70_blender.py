"""Build editable East Steps assets and verify both interchange formats.
Run Blender 4.3 with -b -P steps70_blender.py -- /tmp/Steps70 [Grace] [--preview].
Use --draft for a small camera test. JSON snapshots come from steps70_export.mjs.
After all assets are built, --together stages the three packed blends for a still.
"""
from array import array
from pathlib import Path
import json
import math
import struct
import sys

import bpy
from mathutils import Vector


args = sys.argv[sys.argv.index('--') + 1:]
base = Path(args[0]).resolve()
selected = [s for s in args[1:] if not s.startswith('--')]
models = {'Repair': 'SM_East_Steps', 'Grace': 'SM_Grace_Palmer', 'Anna': 'SM_Anna_Palmer'}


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
    scene.world = bpy.data.worlds.new('East Steps / Blue hour')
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
    scene.render.resolution_x, scene.render.resolution_y = (1280, 1600) if actor else (1920, 1080)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = f'//{label_name}_Still.png'
    scene.view_settings.view_transform = 'AgX'
    if actor:
        eye = src['meta']['eye_height_m']
        side = 1 if label_name == 'Grace' else -1
        target = (0, eye-.056, .04)
        area('Work lamp', (side*.84, eye+.48, 1.1), target, .84, 45, (1, .69, .44))
        area('Window', (-side*1.35, eye+.2, .84), target, 1.25, 29, (.29, .68, 1))
        area('Street rim', (-side*.53, eye+.23, -.66), target, .43, 42, (.34, .82, 1))
        area('Low bounce', (side*.52, .35, 1.3), (0, .62, 0), .9, 14, (1, .58, .34))
        area('Catchlight', (.05, eye+.32, 1.28), target, .26, 4, (1, .96, .81))
        return {
            'Portrait': camera('01 / ' + label_name, (side*.17, eye+.04, 1.22), target, 83),
            'Wardrobe': camera('02 / Work clothes', (-side*.71, 1.08, 3.21), (0, .87, 0), 55),
        }
    area('Rain at the entrance', (97, 4.7, 7.8), (97, 1.55, 12.2), 6.7, 745, (.24, .56, 1))
    area('Passing tram', (90, 3.1, 9.5), (95, 1.88, 12), 2.4, 251, (1, .39, .13))
    area('Blue fill', (97, 2.44, 12.38), (97, 1.03, 17.65), 2.3, 145, (.31, .62, 1))
    area('Repair lamp', (96.5, 1.87, 16.67), (96.37, .72, 17.7), .59, 27, (1, .68, .32))
    area('Bench lamp', (92.89, 1.72, 16.95), (92.86, .85, 17.52), .46, 9, (1, .64, .36))
    area('Ceiling', (97.2, 2.72, 15.2), (97.2, .1, 15.4), 1.74, 61, (1, .69, .41))
    area('Back fill', (102.3, 2.5, 18.4), (98, .85, 16.82), 1.9, 71, (.24, .62, .91))
    return {
        'Interior': camera('01 / East Steps', (96.89, 1.64, 12.66), (96.55, 1.30, 17.67), 19),
        'Storefront': camera('02 / Last shift', (96.24, 1.72, 2.38), (98.23, 2.3, 12.5), 22),
        'Shoe': camera('03 / A worn sole', (96.30, 1.61, 16.29), (96.28, 1.28, 16.89), 34),
        'Boot': camera('04 / Yellow boot', (93.18, 1.52, 16.91), (92.55, 1.45, 17), 26),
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
    scene.cycles.samples = 4 if draft else (22 if actor or '--together' in args else 26)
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


def stage_counter():
    """Rebuild the street scene's dialogue positions from the packed assets."""
    for role, x, z, angle in [('Grace', 98.2, 17.63, -.15), ('Anna', 100.15, 17.52, .234)]:
        file = base / role / (models[role] + '.blend')
        with bpy.data.libraries.load(str(file), link=False) as (source, dest):
            dest.objects = source.objects
        for ob in dest.objects:
            if ob.type == 'MESH':
                scene.collection.objects.link(ob)
                ob.location = world(x, .155, z)
                ob.rotation_euler.z = math.pi + angle
        area(role + ' / strip', (x+.14, 2.43, z+.67), (x, 1.7, z), .54, 33, (.29, .59, 1))
        area(role + ' / shop', (x+.56, 2.19, z-1.21), (x, 1.6, z), .86, 43, (1, .68, .43))
    frame = camera('Family', (101.32, 1.69, 14.68), (99.37, 1.42, 17.59), 43)
    frame.data.dof.use_dof = True
    frame.data.dof.focus_distance = 3.35
    frame.data.dof.aperture_fstop = 2.4
    render_preview({'Counter': frame})


if '--together' in args:
    label_name, actor, origin = 'Repair', False, [27, .155, 12.5]
    bpy.ops.wm.open_mainfile(filepath=str(base / label_name / (models[label_name] + '.blend')))
    scene = bpy.context.scene
    stage_counter()

for label_name in ([] if '--together' in args else selected or models):
    actor = label_name != 'Repair'
    out = base / label_name
    name = models[label_name]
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
    if actor:
        assert .35 < dims[0] < 1.4 and .24 < dims[1] < 1.1 and 1.43 < dims[2] < 2.05, bbox
        assert abs(bbox[0][2]) < .03 and bbox[1][2] > src['meta']['eye_height_m'], bbox
    else:
        assert 63 < bbox[0][0] < 66 and 75 < bbox[1][0] < 80 and 6 < dims[1] < 13, bbox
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
                         sources=src['stats'], versions=dict(three=src['three'], node=src['node'],
                                                            blender=bpy.app.version_string), **src['meta'])}
    (out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n')
    if '--preview' in args:
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
        scene = bpy.context.scene
        assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
        render_preview({key: cam for key, cam in zip(cameras, sorted(
            (o for o in scene.objects if o.type == 'CAMERA'), key=lambda o: o.name))})
