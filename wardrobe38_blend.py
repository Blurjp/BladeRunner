"""Author and re-open the neutral, blue and raking-light inspection study."""
import math
import os
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

base = Path(os.getenv("COAT38_OUT", "/tmp/coat38")).resolve()
stem = "Station_Six_Coat_V38"
mode = sys.argv[sys.argv.index("--") + 1]
if mode == 'make':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(base/(stem+".glb")))
scene = bpy.context.scene
root = bpy.data.objects['Winter coat']
ref = bpy.data.materials
stops = [(1,'Full coat','Full',0), (30,'Name tape','Label',0),
         (45,'Blue lamp','Label',2), (75,'Left cuff','Cuff',0),
         (90,'Raking light','Cuff',1), (120,'Key and tag','Pocket',0)]


def cut(socket, values):
    for f, _, _, kind in stops:
        socket.default_value = values[kind]
        socket.keyframe_insert('default_value', frame=f)


def overlay(name, title, second_color, kind):
    tree = ref[name].node_tree
    shader = tree.nodes['Principled BSDF']
    base_color = shader.inputs['Base Color']
    mixed = tree.nodes.new('ShaderNodeMixRGB')
    mixed.label = mixed.name = title
    mixed.location = (-170,430)
    for n in tree.nodes:
        if n not in (mixed, shader, tree.nodes['Material Output']):
            n.location.x -= 430
    old = base_color.links[0].from_socket
    tree.links.new(old, mixed.inputs[1])
    if isinstance(second_color, tuple):
        mixed.inputs[2].default_value = second_color
        mixed.blend_type = "MIX"
    else:
        tree.links.new(second_color, mixed.inputs[2])
    tree.links.new(mixed.outputs[0], base_color)
    colors = [0.0,0.0,0.0]
    colors[kind] = 1.0
    cut(mixed.inputs[0], colors)
    # Scale emission with the same keyed state and preserve the image strokes.
    tree.links.new(mixed.outputs[0], shader.inputs['Emission Color'])
    colors[kind] = .42 if kind == 2 else .19
    cut(shader.inputs['Emission Strength'], colors)
    return mixed


def add_light(name, point, tint, energy, size):
    data = bpy.data.lights.new(name,'AREA')
    data.size = size
    data.shape = 'DISK'
    data.color = tint
    o = bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    o.location = point
    o.rotation_euler = (-o.location).to_track_quat('-Z','Y').to_euler()
    for f, _, _, kind in stops:
        data.energy = energy[kind]
        data.keyframe_insert('energy', frame=f)


def make():
    root.empty_display_size = .08
    root['Source'] = 'The Ebb Line / Room to Grow'
    root['Inspection'] = '1 full   30 name   45 blue   75 cuff   90 amber   120 pocket'
    scene.frame_start = 1
    scene.frame_end = 149
    scene.render.fps = 24
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = scene.render.resolution_y = 1600
    scene.unit_settings.system = 'METRIC'
    scene.world = bpy.data.worlds.new('After midnight')
    scene.world.color = (.042,.068,.10)
    scene.view_settings.view_transform = 'AgX'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    # Blender's importer can skip EXT_materials_bump. Restore the
    # source weave with the same 0.24 mm height at the cloth shader.
    wool = ref['Storm blue wool'].node_tree
    bump = wool.nodes.new('ShaderNodeBump')
    bump.name = 'Brushed twill'
    bump.location = (-285,-380)
    bump.inputs['Distance'].default_value = .00024
    wool.links.new(wool.nodes['Image Texture'].outputs['Color'], bump.inputs['Height'])
    wool.links.new(bump.outputs['Normal'], wool.nodes['Principled BSDF'].inputs['Normal'])
    uv = bpy.data.images.load(str(base/'UV_Station_06.png'))
    uv.name = 'Blue lamp / STATION 06'
    uv.pack()
    tex = ref['Laundry mark'].node_tree.nodes.new('ShaderNodeTexImage')
    tex.name = tex.label = 'Fluorescent stamp'
    tex.location = (-260,910)
    tex.image = uv
    overlay('Laundry mark','Reveal ink',tex.outputs['Color'],2)
    overlay('Three let-outs','Old gilt thread',(.94,.48,.092,1),1)
    for name, xyz, tint, watts, size in [
        ('Overhead', (.18,-.96,.39), (1,.90,.74), (34,12,7), .70),
        ('Blue', (-.03,-.65,.26), (.27,.49,1), (0,0,14), .35),
        ('Amber', (-.91,-.29,-.13), (1,.46,.13), (0,42,0), .18),
        ('Window', (.49,.22,.08), (.25,.75,1), (18,17,12), .55),
        ('Work light', (-.7,-.51,.25), (.76,.84,1), (11,4,3), .40)]:
        add_light(name, xyz, tint, watts, size)
    for name, x,y,z, distance, height in [
        ('Full', 0,.012,.05,1.76,1.01), ('Label',0,.18,.004,.39,.169),
        ('Cuff',-.25,-.176,.092,.42,.205), ('Pocket',.104,-.12,.148,.38,.203)]:
        lens = bpy.data.cameras.new(name)
        lens.sensor_fit = 'VERTICAL'
        lens.sensor_height = 24
        lens.lens = distance*24/height
        lens.clip_start = .015
        lens.clip_end = 10
        lens.display_size = .043
        camera = bpy.data.objects.new(name,lens)
        scene.collection.objects.link(camera)
        camera.location = (x,-z-distance,y)
        camera.rotation_euler = (math.pi/2,0,0)
    for f,label,shot,_ in stops:
        marker = scene.timeline_markers.new(label,frame=f)
        marker.camera = bpy.data.objects[shot]
    for action in bpy.data.actions:
        for curve in action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = 'CONSTANT'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.clip_start = .01
                view.shading.color_type = 'VERTEX'
                view.region_3d.view_perspective = 'CAMERA'
    scene.camera = bpy.data.objects['Full']
    scene.frame_set(1)
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(stem+'.blend')),compress=True)


def check():
    meshes = [o for o in scene.objects if o.type == 'MESH']
    assert len(meshes)==6
    tri = sum(len(m.data.polygons) for m in meshes)
    assert 81000 < tri < 100000, tri
    assert all(m.data.uv_layers and m.data.color_attributes for m in meshes)
    assert len(bpy.data.images)==4 and all(i.packed_file for i in bpy.data.images)
    assert len(scene.timeline_markers)==6
    for f, _, shot, kind in stops:
        scene.frame_set(f)
        assert scene.camera.name == shot, (f,scene.camera.name)
        for name,title,c in [('Laundry mark','Reveal ink',2),('Three let-outs','Old gilt thread',1)]:
            assert ref[name].node_tree.nodes[title].inputs[0].default_value == float(kind==c)
        assert (bpy.data.lights['Amber'].energy > 0) == (kind==1)
        assert (bpy.data.lights['Blue'].energy > 0) == (kind==2)
        if shot=='Cuff':
            continue
        for obj in meshes:
            if shot=='Label' and obj.active_material.name!='Laundry mark':
                continue
            if shot=='Pocket' and obj.active_material.name!='Foundry stamp':
                continue
            for corner in obj.bound_box:
                p=world_to_camera_view(scene,scene.camera,obj.matrix_world @ Vector(corner))
                assert .002<p.x<.998 and .002<p.y<.998 and p.z>0, (obj.name,p)
    print('Validated packed coat',tri,'triangles, four textures, six camera and lamp states')


if mode=='make':
    make()
else:
    check()
