"""Import the actual flight meshes after aviator32_export.py.
blender -b -t 2 --factory-startup --python-exit-code 1 -P aviator32_blend.py --
blender -b /tmp/aviator32/Flight_Deck_V32.blend -t 2 --python-exit-code 1 -P aviator32_blend.py -- --check
"""
import json, math, os, sys
from pathlib import Path
import bpy
from mathutils import Vector

out=Path(os.getenv('AVIATOR_OUT','/tmp/aviator32'))
manifest=json.loads((out/'index.json').read_text())
def validate():
    D=bpy.data
    sc=bpy.context.scene
    assert len(D.cameras)==6 and len(sc.timeline_markers)==6 and len(D.lights)==15
    assert all(img.packed_file for img in D.images if img.type=='IMAGE' and img.source=='FILE')
    for row in manifest:
        collection=D.collections[row['name'].replace('_',' ')]
        ms=[o for o in collection.all_objects if o.type=='MESH']
        moving=[o for o in collection.all_objects if o.animation_data and o.animation_data.action]
        assert len(moving)==row['tracks'],(len(moving),row)
        faces=sum(sum(len(poly.vertices)-2 for poly in o.data.polygons) for o in ms)
        assert faces==row['tris'],(faces,row)
        sc.frame_set(1)
        first=[o.matrix_world.copy() for o in moving]
        sc.frame_set(20)
        assert all(a!=b.matrix_world for a,b in zip(first,moving))
        print(collection.name,faces,'triangles,',len(moving),'moving assemblies')
    for n in range(6):
        sc.frame_set(n*16+1)
        assert sc.camera.name.startswith(str(n+1)+' / ')
    sc.frame_set(1)
    print('Validated',len([img for img in D.images if img.packed_file]),'packed textures and six camera marks')
if '--check' in sys.argv:
    validate()
    sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
D=bpy.data
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=32
sc.render.resolution_x=1920
sc.render.resolution_y=1080
sc.frame_start=1
sc.frame_end=96
sc.render.fps=24
sc.name='South Port / Airframe service'
sc.world=D.worlds.new('Blue hour')
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.082,.121,.184,1)
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.67
def collection(name):
    c=D.collections.new(name)
    sc.collection.children.link(c)
    return c
bays=collection('Maintenance hangar')
lights=collection('Stage lighting')
cams=collection('Cameras')
def surface(name,color,light=0):
    m=D.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=.36
    p.inputs['Roughness'].default_value=.39
    p.inputs['Emission Color'].default_value=(*color,1)
    p.inputs['Emission Strength'].default_value=light
    return m
slate=surface('Lacquered floor',(.023,.043,.061))
copper=surface('Floor marking',(.68,.312,.125))
ice=surface('Light strip',(.21,.67,1),4.6)
def panel(pos,w,d,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=bpy.context.object
    o.name=mat.name
    o.dimensions=(w,d,.02)
    o.data.materials.append(mat)
    bays.objects.link(o)
    for c in list(o.users_collection):
        if c!=bays:c.objects.unlink(o)
for j,row in enumerate(manifest):
    name=row['name'].replace('_',' ')
    col=collection(name)
    before=set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=str(out/(row['name']+'.glb')),import_pack_images=True)
    objs=set(sc.objects)-before
    for o in objs:
        if col not in list(o.users_collection):col.objects.link(o)
        for c in list(o.users_collection):
            if c!=col:c.objects.unlink(o)
        if o.type=='MESH':
            m=o.data.materials[0]
            if m.name.split('.')[0] in ('Strobe','Light','Nozzle','Navigation lights'):
                e=next((n for n in m.node_tree.nodes if n.type=='EMISSION'),None)
                if e:
                    end=next(n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL')
                    m.node_tree.links.new(e.outputs[0],end.inputs[0])
                    e.inputs['Strength'].default_value=5.1
    root=next(o for o in objs if o.parent is None)
    p=Vector((j*52,0,0))
    root.location=p
    bpy.context.view_layer.update()
    bounds=[o.matrix_world@Vector(v) for o in objs if o.type=='MESH' for v in o.bound_box]
    low=min(v.z for v in bounds)
    root.location.z+=.16-low
    aim=p+Vector((0,0,1.39 if j==1 else 1.08))
    panel(p+Vector((0,0,-.014)),48,80,slate)
    for s in (-1,1):
        panel(p+Vector((s*4.35,0,.001)),.07,17,copper)
        panel(p+Vector((s*4.66,0,.001)),.12,17,ice)
        for n in range(13):
            panel(p+Vector((s*4.119,-5.4+.9*n,.003)),.34,.15,copper)
    for k,(x,y,z,rgb,watts,w,h) in enumerate([
        (3,-5,7,(1,.78,.54),1540,5,2.3),(-4,4,5,(.19,.57,1),1690,6,1),
        (6,4,3,(1,.32,.08),854,1.2,3.4),(-4,-2,3,(.5,.82,1),650,1,3.5),
        (0,0,7,(.7,.86,1),770,6.3,.87)]):
        data=D.lights.new(name+' / Strip '+str(k),'AREA')
        data.color=rgb
        data.shape='RECTANGLE'
        data.size=w
        data.size_y=h
        data.energy=watts
        lamp=D.objects.new(data.name,data)
        lights.objects.link(lamp)
        lamp.location=p+Vector((x,y,z))
        lamp.rotation_euler=(aim-lamp.location).to_track_quat('-Z','Y').to_euler()
    for side in (0,1):
        index=2*j+side+1
        data=D.cameras.new(str(index)+' / '+name+(' / Bow' if side else ' / Aft'))
        data.lens=53
        cam=D.objects.new(data.name,data)
        cams.objects.link(cam)
        ray=Vector((1,-1.21,.52) if side else (-1,1.21,.84))
        cam.location=aim+ray.normalized()*(17 if j==0 else 14.7)
        cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
        sc.timeline_markers.new(cam.name,frame=1+(index-1)*16).camera=cam
        if index==1:sc.camera=cam
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA'
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='TEXTURE'
note=D.texts.new('Flight deck')
note.write('The Ebb Line / South Port\nEach vehicle is a separate collection with a four-second mechanical departure animation. The six shot markers are spaced sixteen frames apart. F12 renders the current camera. The in-game instrument bay, weather shaders and live exhaust are separate runtime systems.')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
validate()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Flight_Deck_V32.blend'),compress=True)
