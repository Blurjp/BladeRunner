"""Build Gabriel Vega at the shared Salt Terrace bench pivot, Blender 4.3.
node gabriel78_export.mjs Gannet67
blender -b --python-exit-code 1 -P gabriel78_blender.py -- Gannet67 [--preview]
Each FBX is a single static mesh. Editable .blend and GLB versions retain
the expression samples. GabrielBody/Gabriel_Assembly.blend is the full portrait.
"""
from array import array
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import zlib
import struct
import sys

import bpy
from mathutils import Matrix, Vector


args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
paths = [s for s in args if not s.startswith('--')]
assert len(paths) <= 1, 'Pass at most one Gannet67 directory'
base = Path(paths[0] if paths else 'Gannet67').resolve()

layout = {
    'body': ('GabrielBody', 'SM_Gabriel_Body', 'GB', 19, 53910,
             ((-30.42, -13.82, -58), (24.19, 57.97, 73.75)), (0, 0, 0)),
    'head': ('GabrielHead', 'SM_Gabriel_Head', 'GH', 17, 68904,
             ((-8.47, -4.37, 64.73), (9.40, 19.85, 90.19)), (.2753, 7.5315, 76.7837)),
    'arm': ('GabrielArm', 'SM_Gabriel_Arm', 'GR', 9, 10388,
            ((14.14, -1.81, 18.19), (35.20, 40.90, 56.68)), (19.8663, 4.9751, 51.0093)),
}
keys = {'body': ['Reach', 'Private'], 'head': ['Vowel', 'Blink', 'Private', 'Tested', 'Reach'],
        'arm': ['Reach', 'Private', 'Tested', 'Carried']}
origin = (0, 0, 0)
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


def control(names):
    # A single set of sliders drives each part. The GLB retains the
    # per-piece morph targets only, the FBX is a single static mesh.
    ob = bpy.data.objects.new("Performance", None)
    ob.empty_display_size = .07
    scene.collection.objects.link(ob)
    for key in names:
        ob[key] = 0.0
        ob.id_properties_ui(key).update(min=0.0, max=1.0, description=f'Gabriel Vega / {key}')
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
    scene.world = bpy.data.worlds.new('Salt Terrace / Listening')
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
    scene.render.filepath = '//Gabriel_Still.png'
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
        'Portrait': camera('01 / Gabriel', (.27, eye+.026, 1.19), (.028, .704, .144), 73),
        'Wardrobe': camera('02 / On the bench', (-.75, .55, 2.47), (0, .17, .16), 52),
        'Punch': camera('03 / Ticket punch', (.53, .36, .76), (.301, .27, .375), 74),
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
    folder = out / "Preview"
    folder.mkdir(exist_ok=True)
    draft = '--draft' in args
    scene.render.resolution_percentage = 28 if draft else 66
    scene.cycles.samples = 4 if draft else 20
    scene.cycles.max_bounces = 3
    if not scene.use_nodes:
        setup_compositor()
    for label, cam in cameras.items():
        scene.camera = cam
        scene.render.filepath = str(folder / f'Gabriel_{label}.png')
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
    if extension == 'fbx':
        assert not objects[0].data.shape_keys, 'Unexpected FBX morph curves'
    assert all(abs(x - y) < .002 for a, b in zip(bbox, bounds(objects)) for x, y in zip(a, b)), bounds(objects)
    print(name, 'ROUND TRIP', extension, count, 'triangles', len(materials), 'slots', bounds(objects))



def validate_input(part, doc):
    folder, stem, prefix, count, budget, limits, pivot = layout[part]
    meta = doc['meta']
    assert doc['model'] == stem and doc['label'] == folder and meta['part'] == part
    assert doc['origin'] == list(origin) and meta['forward_ue'] == [0, 1, 0]
    assert meta['placement_ue_cm'] == [-3316, -2659.3, 1878.7] and meta['placement_yaw_deg'] == 180
    assert meta['shape_keys'] == keys[part] and meta['eye_height_m'] == .761
    assert (Vector(meta['rotation_pivot_cm']) - Vector(pivot)).length < .002
    assert len(doc['rows']) == count
    assert abs(sum(len(row['tri'])//3 for row in doc['rows']) - budget) < 36
    suffixes = {'Skin', 'Twill', 'Polished_fittings'}
    if part == 'head':
        suffixes.update({'Hair', 'Glass', 'Eyes'})
        assert doc['mats']['GH_Glass']['opacity'] == .082
    assert set(doc['mats']) == {prefix+'_'+suffix for suffix in suffixes}
    maps = {f'T_{folder}_{i:02d}.png' for i in range(1, 5 if part == 'head' else 4)}
    assert set(doc['images']) == maps == {m['texture'] for m in doc['mats'].values() if m['texture']}
    return maps


def check_limits(part, bbox):
    # Handedness conversion reverses Y bounds but leaves all pivots fixed.
    lo, hi = bbox
    converted = [(100*lo[0], -100*hi[1], 100*lo[2]), (100*hi[0], -100*lo[1], 100*hi[2])]
    for measured, reference in zip(converted, layout[part][5]):
        assert all(abs(a-b) < .03 for a, b in zip(measured, reference)), (part, measured, reference)


def check_drivers(active, components, names):
    for key in names:
        values = [o.data.shape_keys.key_blocks[key] for o in components if o.data.shape_keys
                  and key in o.data.shape_keys.key_blocks]
        assert values, key
        for level in (.65, 0.0):
            active[key] = level
            active.update_tag()
            bpy.context.view_layer.update()
            assert all(abs(v.value-level) < .00001 for v in values), key


def export_part(part, doc, staging):
    global src, out, scene, name, palette, performance, path, materials, triangles, bbox
    src = doc
    label_name, name, prefix, count, budget, limits, pivot = layout[part]
    materials = src['mats']
    textures = validate_input(part, src)
    out = staging / label_name
    out.mkdir()
    path = out / name
    for key, image in src['images'].items():
        detail_png(out / key, image)
    scene = reset()
    palette = {key: setup_material(key, params) for key, params in materials.items()}
    performance = control(keys[part])
    objects = [mesh(row) for row in src['rows']]
    cameras = studio()
    set_view(cameras[{'head': 'Portrait', 'body': 'Wardrobe', 'arm': 'Punch'}[part]])
    bpy.context.view_layer.update()
    bbox = bounds(objects)
    check_limits(part, bbox)
    dims = [round(b-a, 5) for a, b in zip(*bbox)]
    triangles = sum(len(o.data.polygons) for o in objects)
    vertices = sum(len(o.data.vertices) for o in objects)
    assert len(objects) == count and abs(triangles-budget) < 36
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)
    check_drivers(performance, objects, keys[part])
    for obj in objects:
        if obj.data.shape_keys:
            for shape in list(obj.data.shape_keys.key_blocks)[1:]:
                shape.driver_remove('value')
                shape.value = 0.0
    bpy.context.view_layer.update()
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
    assert len(loaded) == count
    assert sum(len(o.data.polygons) for o in loaded) == triangles
    assert sum(len(o.data.vertices) for o in loaded) == vertices

    check_drivers(scene.objects['Performance'], loaded, keys[part])
    check_limits(part, bounds(loaded))
    (out / 'manifest.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print('Verified', name, vertices, 'vertices,', triangles, 'triangles,', len(materials), 'slots')


def assembly(docs, staging):
    global src, out, scene, palette, performance
    scene = reset()
    controls = sorted({s for group in keys.values() for s in group})
    performance = control(controls)
    components = []
    for part, src in docs.items():
        out = staging / layout[part][0]
        palette = {key: setup_material(key, params) for key, params in src['mats'].items()}
        pivot = bpy.data.objects.new('Gabriel / '+part+' pivot', None)
        pivot.empty_display_size = .041
        scene.collection.objects.link(pivot)
        x, y, z = src['meta']['rotation_pivot_cm']
        center = Vector((x, -y, z)) / 100
        pivot.location = center
        pivot['part'] = part
        for row in src['rows']:
            component = mesh(row)
            component.parent = pivot
            component.matrix_parent_inverse = Matrix.Translation(-center)
            components.append(component)
    out = staging / 'GabrielBody'
    assembled = out / 'Gabriel_Assembly.blend'
    cameras = studio()
    set_view(cameras['Portrait'])
    bpy.context.view_layer.update()
    check_drivers(performance, components, controls)
    bpy.ops.wm.save_as_mainfile(filepath=str(assembled), compress=True)
    bpy.ops.wm.open_mainfile(filepath=str(assembled))
    scene = bpy.context.scene
    assert all(i.packed_file for i in bpy.data.images if i.source == 'FILE' and i.users)
    loaded = [o for o in scene.objects if o.type == 'MESH']
    assert len(loaded) == sum(spec[3] for spec in layout.values())
    for part in docs:
        check_limits(part, bounds([o for o in loaded if o.parent['part'] == part]))
    check_drivers(scene.objects['Performance'], loaded, controls)
    if '--preview' in args:
        saved = sorted((o for o in scene.objects if o.type == 'CAMERA'), key=lambda o: o.name)
        render_preview(dict(zip(('Portrait', 'Wardrobe', 'Punch'), saved)))


def main():
    # Each actor directory is published only after all parts round-trip.
    # Unrelated Gannet assets and any existing completed build stay untouched.
    docs = {}
    for part, (folder, *_) in layout.items():
        target = base / folder
        if target.exists():
            raise FileExistsError(f'{target} already exists. Use a fresh output directory.')
        doc = json.loads((base / (folder + '.json')).read_text(encoding='utf-8'))
        validate_input(part, doc)
        docs[part] = doc
    bpy.context.preferences.filepaths.save_version = 0
    with TemporaryDirectory(prefix='Gabriel_build_', dir=base) as work:
        staging = Path(work)
        for part, doc in docs.items():
            export_part(part, doc, staging)
        assembly(docs, staging)
        reset()
        for folder, *_ in layout.values():
            (staging / folder).rename(base / folder)


main()
