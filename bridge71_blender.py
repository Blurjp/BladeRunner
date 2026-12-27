"""Build East Span and its standalone recorder from bridge71_export.mjs.
blender -b --factory-startup -t 4 --python-exit-code 1 -P bridge71_blender.py -- /tmp/Deck71 [--preview]
"""
from array import array
from pathlib import Path
import json
import struct
import sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
root = Path(args[0]).resolve()
out = root / 'Bridge'
reports = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    return scene


def material(name, params):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    shader = tree.nodes.get('Principled BSDF')
    for key, field in [('Metallic', 'metal'), ('Roughness', 'rough'), ('Alpha', 'opacity')]:
        shader.inputs[key].default_value = params[field]
    m.use_backface_culling = not params['double_sided']
    if params['opacity'] < 1 or params['alpha']:
        m.surface_render_method = 'BLENDED'
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.location = (-430, 250)
    tex.extension = 'REPEAT' if params['repeat'] else 'EXTEND'
    tex.image = bpy.data.images.load(str(out / params['texture']), check_existing=True)
    tex.image.colorspace_settings.name = 'sRGB'
    if not tex.image.packed_file:
        tex.image.pack()
    tree.links.new(tex.outputs['Color'], shader.inputs['Base Color'])
    if params['alpha']:
        tree.links.new(tex.outputs['Alpha'], shader.inputs['Alpha'])
    if params['emit']:
        tree.links.new(tex.outputs['Color'], shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = params['emit']
    return m


def build(part):
    mesh = bpy.data.meshes.new(part['name'])
    ids = part['tri']
    mesh.from_pydata(part['xyz'], [], list(zip(ids[::3], ids[1::3], ids[2::3])))
    mesh.update()
    assert not mesh.validate(), mesh.name
    paint = mesh.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
    paint.data.foreach_set('color', array('f', (v for col in part['clr'] for v in (*col, 1.0))))
    key = part['mat']
    layer = mesh.uv_layers.new(name='UVMap')
    # Non-degenerate chart for each triangle in its constant colour swatch.
    pad = [(-.02, -.02), (.02, -.02), (0, .02)] if source['mats'][key].get('swatch') else [(0, 0)] * 3
    layer.data.foreach_set('uv', array('f', (p + pad[j % 3][axis] for j, i in enumerate(ids)
                                           for axis, p in enumerate(part['uv'][i]))))
    mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
    mesh.normals_split_custom_set_from_vertices(part['n'])
    mesh.materials.append(palette[key])
    obj = bpy.data.objects.new(part['name'], mesh)
    scene.collection.objects.link(obj)
    obj.location = part['pivot']
    return obj


def bounds(meshes):
    points = [o.matrix_world @ Vector(corner) for o in meshes for corner in o.bound_box]
    return [[round(op(p[i] for p in points), 6) for i in range(3)] for op in (min, max)]


def near(a, b):
    return all(abs(x - y) < .0002 for row, col in zip(a, b) for x, y in zip(row, col))


def studio():
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.max_bounces = 4
    scene.cycles.sample_clamp_indirect = 1.57
    scene.cycles.sample_clamp_direct = 9.0
    scene.cycles.use_denoising = False
    scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'AgX'
    scene.world = bpy.data.worlds.new('High water')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.06, .13, .22, 1)
    bg.inputs['Strength'].default_value = .57

    def add(data, at, target):
        obj = bpy.data.objects.new(data.name, data)
        scene.collection.objects.link(obj)
        obj.location = at
        obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()
        return obj

    def light(name, at, target, size, energy, rgb):
        data = bpy.data.lights.new(name, 'AREA')
        data.shape, data.size, data.energy, data.color = 'DISK', size, energy, rgb
        add(data, at, target)

    def camera(label, at, target, lens):
        data = bpy.data.cameras.new(label)
        data.lens = lens
        data.clip_start = .015
        return add(data, at, target)

    face = Vector(source['focus'])
    light('Station / frosted bar', face + Vector((-.51, .38, .73)), face, .82, 14, (1, .71, .42))
    light('Station / relays', face + Vector((-.39, -.66, .09)), face, .49, 6, (.25, .71, 1))
    light('Station / rear rim', face + Vector((.17, .56, .46)), face, .38, 9, (.32, .73, 1))
    scene.camera = camera('Plate', face + Vector((-1.307, .26, .139)), face, 40)
    if full:
        for j in range(-2, 3):
            light('Downlight', (0, 3.19 * j, 3.09), (0, 3.19 * j, 0), 1.43, 31, (1, .63, .32))
        light('Tide', (-2.5, 0, 2.7), (1, 1, .9), 5, 320, (.22, .59, 1))
        light('Landing', (1.48, 6.9, 2.6), (0, 1, .9), 3, 108, (.21, .67, 1))
        scene.camera = camera('East Span', (-.72, -4.37, 1.44), (.40, -.14, 1.32), 19)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                v = area.spaces.active
                v.overlay.show_overlays = False
                v.shading.color_type = 'TEXTURE'
                v.region_3d.view_perspective = 'CAMERA'


def write_glb(path):
    # The diffuse atlas already includes vertex colour. Omitting COLOR_0
    # avoids double tint when a glTF viewer multiplies the two channels.
    bpy.ops.export_scene.gltf(filepath=str(path), use_selection=True, export_format='GLB',
                              export_vertex_color='NONE', export_all_vertex_colors=False, export_animations=False)
    with path.open('rb') as f:
        f.seek(12)
        size, kind = struct.unpack('<I4s', f.read(8))
        assert kind == b'JSON'
        doc = json.loads(f.read(size))
    assert all('bufferView' in image for image in doc['images'])
    for m in doc['materials']:
        spec = source['mats'][m['name']]
        assert 'baseColorTexture' in m['pbrMetallicRoughness']
        if spec['emit']:
            assert 'emissiveTexture' in m
        if spec['opacity'] < 1 or spec['alpha']:
            assert m.get('alphaMode') == 'BLEND', m
    for m in doc['meshes']:
        for p in m['primitives']:
            assert 'COLOR_0' not in p['attributes'] and 'TEXCOORD_0' in p['attributes']


def write_fbx(path):
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = o.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    shapes = []
    for i, box in enumerate(source['collision']):
        bpy.ops.mesh.primitive_cube_add(size=1, location=box['center'])
        h = bpy.context.active_object
        h.name = h.data.name = f'UCX_{name}_{i:02d}'
        h.scale = box['size']
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        shapes.append(h)
    for obj in [o, *shapes]:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.export_scene.fbx(filepath=str(path), use_selection=True, object_types={'MESH'},
                             apply_unit_scale=True, apply_scale_options='FBX_SCALE_NONE', axis_forward='-Y',
                             axis_up='Z', mesh_smooth_type='FACE', colors_type='SRGB', path_mode='STRIP',
                             bake_anim=False, add_leaf_bones=False)


def check(format):
    if format == 'blend':
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
        assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
    else:
        reset()
        filename = str(path.with_suffix('.' + format))
        if format == 'fbx':
            bpy.ops.import_scene.fbx(filepath=filename, use_anim=False, colors_type='SRGB')
        else:
            bpy.ops.import_scene.gltf(filepath=filename)
    parts = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    bodies = [o for o in parts if not o.name.startswith('UCX_')]
    assert sum(len(o.data.polygons) for o in bodies) == triangles
    assert near(bounds(bodies), bbox), (bounds(bodies), bbox)
    assert all(o.data.uv_layers for o in bodies)
    assert {m.name for o in bodies for m in o.data.materials} == set(source['mats'])
    images = {tuple(n.image.size) for o in bodies for m in o.data.materials for n in m.node_tree.nodes
              if n.type == 'TEX_IMAGE' and n.image}
    assert (1832, 1124) in images and (512, 512) in images, (format, images)
    if full:
        assert (1024, 512) in images and (1024, 128) in images
    if format == 'fbx':
        assert len(bodies) == 1 and bodies[0].data.color_attributes
        assert len(parts) == 1 + len(source['collision'])
        for i, box in enumerate(source['collision']):
            h = bpy.data.objects[f'UCX_{name}_{i:02d}']
            assert near([h.location, h.dimensions], [box['center'], box['size']])
    else:
        assert len(bodies) == len(source['rows'])
        for part in source['rows']:
            obj = bpy.data.objects[part['name']]
            assert near([obj.location], [part['pivot']])
    print(format, name, triangles, 'triangles', len(images), 'maps', bounds(bodies), 'verified')


for name in ('SM_East_Span', 'SM_Tide_Recorder'):
    full = name == 'SM_East_Span'
    source = json.loads((root / (name + '.json')).read_text())
    assert name == source['model']
    scene = reset()
    path = out / name
    palette = {title: material(title, spec) for title, spec in source['mats'].items()}
    meshes = [build(row) for row in source['rows']]
    studio()
    bpy.context.view_layer.update()
    bbox = bounds(meshes)
    dims = [round(b - a, 5) for a, b in zip(*bbox)]
    if full:
        assert 3.3 < dims[0] < 3.4 and abs(dims[1]-24.6) < .001 and 4 < dims[2] < 4.2, dims
    else:
        assert .22 < dims[0] < .25 and 2.04 < dims[1] < 2.1 and .84 < dims[2] < .85, dims
    triangles = sum(len(o.data.polygons) for o in meshes)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)
    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    write_glb(path.with_suffix('.glb'))
    write_fbx(path.with_suffix('.fbx'))
    for ext in ('glb', 'fbx', 'blend'):
        check(ext)
    reports[name] = dict(
        dimensions_m=dims, bounds_m=bbox, triangles=triangles, materials=source['mats'],
        render_parts=len(meshes), three_origin_xyz=source['origin'], face_center_m=source['focus'],
        axis='Blender XYZ = game X, -Z, Y relative to origin. Face normal points along negative X.',
        pose='Both faders up, stationary. Turn each transport group about local X, slide each fader down by 0.135 m.',
        textures='Packed in BLEND and GLB. Keep the PNGs beside FBX. Base maps already include colour. Avoid a second vertex tint.',
        collision_fbx=source['collision'], versions=dict(**source['versions'], blender=bpy.app.version_string),
        verified=['blend','glb','fbx'])
    if '--preview' in args:
        scene = bpy.context.scene
        scene.render.resolution_percentage = 72
        # Filter indirect-light noise without smearing the printed legend.
        scene.cycles.samples = 21
        scene.use_nodes = True
        scene.view_layers[0].use_pass_diffuse_color = True
        tree = scene.node_tree
        layers = tree.nodes.get('Render Layers')
        blur = tree.nodes.new('CompositorNodeBilateralblur')
        blur.sigma_color = .023
        blur.sigma_space = 1.61
        tree.links.new(layers.outputs['Image'], blur.inputs['Image'])
        tree.links.new(layers.outputs['DiffCol'], blur.inputs['Determinator'])
        tree.links.new(blur.outputs['Image'], tree.nodes.get('Composite').inputs['Image'])
        scene.render.filepath = str(out / (name + '_Still.png'))
        bpy.ops.render.render(write_still=True)
(out / 'manifest.json').write_text(json.dumps(reports, indent=2) + '\n')
