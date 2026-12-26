"""Join the Nightjar and cabin exports in Blender 4.3 without external libraries.

First create both .blend files per courier33_export.py and salon33_export.py.
Run from this directory. Override NIGHTJAR_OUT and SALON_OUT to move the exports.
blender -b --factory-startup -t 2 --python-exit-code 1 -P combined33.py --
blender -b /tmp/salon33/Nightjar_Complete_V33.blend -t 2 --python-exit-code 1 -P combined33.py -- --check

The scene selector switches between the complete craft and the cutaway.
Both scenes use exactly the same editable objects, transforms and actions.
"""
from pathlib import Path
import os
import sys
import bpy
from mathutils import Vector

EXT = Path(os.getenv('NIGHTJAR_OUT', '/tmp/courier33')) / 'Nightjar_V33.blend'
OUT = Path(os.getenv('SALON_OUT', '/tmp/salon33'))
CAB = OUT / 'Nightjar_Salon_V33.blend'
FILE = OUT / 'Nightjar_Complete_V33.blend'
FULL, CUT = '01  Nightjar  /  Complete vessel', '02  Nightjar  /  Passenger deck'
SHELL = '01  Hull and opaque glass  /  hide for cutaway'
PODS = '02  Engines and flight surfaces'
PASS = '03  Passenger deck  /  Z -1.80 m'
RIG = '04  Exterior lighting and cameras'
SHIP, DECK = 'Nightjar 07', 'Nightjar / Passage 07'
Z_DECK = -1.8
D = bpy.data


def build():
    bpy.ops.wm.open_mainfile(filepath=str(EXT))
    sc = bpy.context.scene
    sc.name = FULL
    sc.frame_set(1)
    sc.unit_settings.system = 'METRIC'
    sc.view_layers[0].name = 'Exterior'
    sc.collection.children['Inspection lights and cameras'].name = RIG
    ship = D.objects[SHIP]
    # Keep the common transform outside the collection hidden aboard.
    for group, label in [('Passenger vessel', SHELL), ('Engineering', PODS)]:
        piece = D.objects[group]
        coll = D.collections.new(label)
        sc.collection.children.link(coll)
        for obj in (piece, *piece.children_recursive):
            coll.objects.link(obj)
            sc.collection.objects.unlink(obj)
    with D.libraries.load(str(CAB), link=False) as (src, dst):
        assert 'Nightjar_Salon_V33' in src.collections
        dst.collections = ['Nightjar_Salon_V33']
    cabin = dst.collections[0]
    cabin.name = PASS
    sc.collection.children.link(cabin)
    deck = D.objects[DECK]
    # Blender maps the WebGL ferry coordinates (x, y, z) to (x, -z, y).
    # Imported meshes and animated fittings already have a local parent.
    # Parent the additional cameras and fill lights at their deck coordinates.
    for obj in cabin.objects:
        if obj != deck and obj.parent is None:
            assert obj.type in ('CAMERA', 'LIGHT')
            obj.parent = deck
    deck.parent = ship
    deck.location.z = Z_DECK
    ship['Forward'] = '+Y in Blender'
    deck['Deck datum in metres'] = Z_DECK
    # The sixth exterior camera was authored on board. Assign it to the
    # passenger timeline to avoid looking into the opaque glass proxy.
    onboard = D.objects['6 • Onboard']
    ext_shots = [m.camera for m in sorted(sc.timeline_markers, key=lambda m: m.frame)
                 if m.camera != onboard]
    aboard_shots = [D.objects['Nightjar_Salon_V33 / ' + n] for n in (
        'Post', 'Lounge', 'Sky bar', 'Panorama', 'Recorder', 'Airlock', 'Toward the stern')]
    aboard_shots.append(onboard)

    # A shared collection with per-view-layer visibility avoids object copies,
    # drivers or startup scripts. The pods remain visible from the lounges.
    cut = sc.copy()
    cut.use_fake_user = True
    cut.name = CUT
    layer = cut.view_layers[0]
    layer.name = 'On board'
    layer.layer_collection.children[SHELL].exclude = True
    for scene, shots, step, end in ((sc, ext_shots, 19, 96), (cut, aboard_shots, 18, 144)):
        scene.render.engine = 'CYCLES'
        scene.cycles.device = 'CPU'
        scene.render.threads_mode = 'FIXED'
        scene.render.threads = 2
        scene.cycles.samples = 64
        scene.cycles.use_denoising = False
        scene.render.fps = 24
        scene.frame_start = 1
        scene.frame_end = end
        scene.timeline_markers.clear()
        for n, cam in enumerate(shots):
            label = cam.name.split(' / ')[-1]
            scene.timeline_markers.new(label, frame=1 + n * step).camera = cam
        scene.camera = shots[0]
        scene.frame_set(1)
    # Use the cabin's softer sky for the interior, keeping the original
    # exterior environment and the engine lighting on both views.
    cut.world = sc.world.copy()
    cut.world.name = 'Cabin fill'
    cut.world.node_tree.nodes['Background'].inputs[0].default_value = (.18, .42, .55, 1)
    for screen in D.screens:
        for area in screen.areas:
            if area.type != 'VIEW_3D':
                continue
            view = area.spaces.active
            view.overlay.show_overlays = False
            view.use_local_camera = False
            view.clip_start = .02
            view.clip_end = 1200
            view.shading.color_type = 'TEXTURE'
            view.region_3d.view_distance = 30
            view.region_3d.view_perspective = 'CAMERA'
    D.texts.new('START HERE - Nightjar').write(
        'NIGHTJAR   /   Pier Six   /   07\n\n'
        'Choose a scene in the top bar.\n'
        '01   Complete vessel. Frames 1 to 96 switch between five exterior views.\n'
        '02   Passenger deck. Frames 1 to 144 switch between eight views aboard.\n'
        'Press Numpad 0 to leave the active camera. Press Space to play.\n\n'
        'Both scenes share the same objects and animation. The deck scene excludes\n'
        'the hull collection for both the viewport and rendering. Its engine pods\n'
        'remain visible. Use the Outliner to toggle the hull for a cutaway.\n'
        'The passenger deck is 1.8 metres below the vessel origin, forward +Y.\n'
        'Move Nightjar 07 to reposition the craft and the interior. The exterior\n'
        'camera rig stays in world coordinates. The game supplies the surrounding\n'
        'city, characters, transit route and emergency lighting.\n')
    for dependency in list(D.libraries):
        if not D.user_map().get(dependency):
            D.libraries.remove(dependency)
    bpy.ops.file.pack_all()
    check()
    bpy.ops.wm.save_as_mainfile(filepath=str(FILE), compress=True)


def check():
    sc, cut = D.scenes[FULL], D.scenes[CUT]
    assert bpy.context.scene == sc and len(D.scenes) == 2
    assert not D.libraries, 'An external link survived the append'
    images = [im for im in D.images if im.type == 'IMAGE' and im.source == 'FILE']
    assert len(images) == 7 and all(im.packed_file and im.packed_file.size > 0 for im in images)
    assert not sc.view_layers[0].layer_collection.children[SHELL].exclude
    assert cut.view_layers[0].layer_collection.children[SHELL].exclude
    assert 'Passenger vessel' not in cut.view_layers[0].objects
    assert all(name in cut.view_layers[0].objects for name in [SHIP, DECK, 'Engineering'])
    assert set(sc.objects) == set(cut.objects)
    assert len(D.cameras) == 13 and len(D.lights) == 16
    shots = set()
    for scene, count in [(sc, 5), (cut, 8)]:
        assert len(scene.timeline_markers) == count
        assert scene.cycles.device == 'CPU' and scene.render.threads == 2
        for m in scene.timeline_markers:
            assert m.camera.name in scene.view_layers[0].objects
            assert m.camera.type == 'CAMERA' and m.camera not in shots
            scene.frame_set(m.frame)
            assert scene.camera == m.camera, m.name
            shots.add(m.camera)
        scene.frame_set(1)
    # The two timeline lengths follow the source clips. Validate animation
    # before and after reopening, including motion inside the shared deck.
    moving = [o for o in sc.objects if o.animation_data and o.animation_data.action]
    assert len(moving) == 16
    assert sorted(round(o.animation_data.action.frame_range[1]) for o in moving) == [96]*8 + [144]*8
    initial = [o.matrix_world.copy() for o in moving]
    sc.frame_set(24)
    assert all(o.matrix_world != m for o, m in zip(moving, initial))
    sc.frame_set(1)
    ship, deck = D.objects[SHIP], D.objects[DECK]
    assert ship.matrix_world.translation.length < 1e-6 and deck.parent == ship
    assert (deck.matrix_world.translation - Vector((0, 0, Z_DECK))).length < 1e-5
    assert abs(D.objects['Air lock extension'].matrix_world.translation.y + 8) < 1e-5
    for ob in shots:
        if ob.name.startswith('Nightjar_Salon_V33'):
            x, y, z = ob.matrix_world.translation
            assert ob.parent == deck and abs(x) < 5 and abs(y) < 15 and 1.45 < z - Z_DECK < 1.8
    meshes = [o for o in sc.objects if o.type == 'MESH']
    count = sum(len(o.data.loop_triangles) for o in meshes)
    assert len(meshes) == 113 and count == 155512
    print('Nightjar complete:', len(meshes), 'meshes,', count, 'triangles,',
          len(shots), 'camera cuts,', len(moving), 'animated fittings,',
          len(images), 'packed images, deck Z', round(deck.matrix_world.translation.z, 2))


if '--check' in sys.argv:
    check()
else:
    build()
