"""Import, light and validate the tethered tender exported from cradle36.js."""
import os,sys
from pathlib import Path
import bpy
from mathutils import Vector
base=Path(os.getenv('FINCH36_OUT','/tmp/finch36'))
scene=bpy.context.scene
if '--check' not in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=30
    bpy.ops.import_scene.gltf(filepath=str(base/'Finch_09_V36.glb'))
    scene.frame_start=0
    scene.frame_end=240
    root=bpy.data.objects['Finch09']
    def track(ob):
        con=ob.constraints.new('TRACK_TO')
        con.target=root
        con.track_axis='TRACK_NEGATIVE_Z'
        con.up_axis='UP_Y'
    for name,xyz,c,power,size in [
        ('Stair lamp',(-7,-4,6),(1,.63,.32),2900,5),
        ('Dispatch',(2,4,2),(.22,.64,1),3200,4),
        ('Sky fill',(-13,3,-2),(.42,.65,1),2600,6)]:
        light=bpy.data.lights.new(name,'AREA')
        light.color=c
        light.energy=power
        light.shape='DISK'
        light.size=size
        ob=bpy.data.objects.new(name,light)
        scene.collection.objects.link(ob)
        ob.location=xyz
        track(ob)
    for title,point,mm in [('Clamp detail',(-13,-5,-3),58),('Dock camera',(-9,-12,2.5),49)]:
        cam=bpy.data.cameras.new(title)
        cam.lens=mm
        eye=bpy.data.objects.new(title,cam)
        eye.location=point
        scene.collection.objects.link(eye)
        track(eye)
        scene.camera=eye
    scene.world=bpy.data.worlds.new('Night shift')
    scene.world.color=(.025,.045,.079)
    scene.view_settings.view_transform='AgX'
    for fr,title in [(0,'Bay release'),(99,'Extend clamps'),(135,'Recover call box'),(150,'Return'),(240,'Berth')]:
        scene.timeline_markers.new(title,frame=fr)
    scene.frame_set(118)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.overlay.show_overlays=False
                view.region_3d.view_perspective='CAMERA'
                view.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(base/'Finch_09_V36.blend'),compress=True)
else:
    root=bpy.data.objects['Finch09']
    meshes=sum(o.type=='MESH' for o in scene.objects)
    assert meshes==136
    def at(f):
        scene.frame_set(f)
        return [o.matrix_world.copy() for o in (root,bpy.data.objects['ClampL'],bpy.data.objects['Fan1'])]
    a,b,c=at(0),at(118),at(240)
    assert (b[0].translation-a[0].translation).length>9 and (c[0].translation-a[0].translation).length<.2
    assert (b[0].inverted()@b[1]).translation.x<-1.8
    assert a[2].to_quaternion().rotation_difference(b[2].to_quaternion()).angle>.1
    print('Finch animation verified',meshes,'meshes',len(scene.timeline_markers),'markers')
