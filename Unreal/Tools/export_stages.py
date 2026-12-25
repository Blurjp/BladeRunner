"""Bake the two offline Blender projects to seven local-origin FBX files and PBR metadata.
Usage: blender -b -t 2 --factory-startup --python-exit-code 1 -P export_stages.py -- Rooms.blend Ship.blend Raw
"""
import bpy,sys,json,hashlib,math
from pathlib import Path
from mathutils import Matrix,Vector

rooms,ship,out=map(lambda a:Path(a).resolve(),sys.argv[sys.argv.index('--')+1:])
out.mkdir(exist_ok=True,parents=True)
catalog=dict(format=1,assets={},materials={})

def texture_for(image):
    pixels=bytes(image.packed_file.data)
    ext='jpg' if pixels[:2]==b'\xff\xd8' else 'png'
    tag='T_Ebb_'+hashlib.sha256(pixels).hexdigest()[:12]
    target=out/(tag+'.'+ext)
    target.write_bytes(pixels)
    return tag,target

def simplify(m,tag):
    nodes=m.node_tree.nodes
    bs=next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
    em=next((n for n in nodes if n.type=='EMISSION'),None)
    img=next((n.image for n in nodes if n.type=='TEX_IMAGE'),None)
    info={'name':m.name,'rgb':list(m.diffuse_color[:3]),
          'rough':float(bs.inputs['Roughness'].default_value) if bs else .66,
          'metal':float(bs.inputs['Metallic'].default_value) if bs else .0,
          'glow':float(em.inputs[1].default_value) if em else float(bs.inputs['Emission Strength'].default_value) if bs else 0.0}
    if info['glow']>0.5:info['glow']*=2.2
    mat=bpy.data.materials.new(tag);mat.use_nodes=True;mat.diffuse_color=m.diffuse_color
    p=mat.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Metallic'].default_value=info['metal'];p.inputs['Roughness'].default_value=info['rough']
    p.inputs['Emission Strength'].default_value=info['glow'];p.inputs['Emission Color'].default_value=m.diffuse_color
    if img:
        info['texture'],path=texture_for(img)
        tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image=bpy.data.images.load(str(path),check_existing=True)
        mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
        if info['glow']>0:mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Emission Color'])
    catalog['materials'][tag]=info
    return mat

def compact(label,selected,origin):
    # Use private copies so shared meshes of later rooms keep the original material bank.
    scene=bpy.context.scene
    anchor=bpy.data.objects.new(label,bpy.data.meshes.new(label));scene.collection.objects.link(anchor)
    transforms=[Matrix.Translation(-origin)@o.matrix_world.copy() for o in selected]
    mats={}
    parts=[]
    for o,M in zip(selected,transforms):
        g=o.data.copy()
        assert len(g.materials)==1 and len(g.uv_layers)==1
        m=o.active_material
        if m not in mats:mats[m]=simplify(m,'M_'+label[3:]+'_%03d'%len(mats))
        g.materials[0]=mats[m]
        g.uv_layers[0].name='UVMap'
        child=bpy.data.objects.new('Part',g)
        scene.collection.objects.link(child);child.matrix_world=M
        parts.append(child)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts+[anchor]:o.select_set(True)
    bpy.context.view_layer.objects.active=anchor
    bpy.ops.object.join()
    bpy.context.view_layer.update()
    g=anchor.data;g.calc_loop_triangles()
    assert len(g.uv_layers)==1 and len(g.materials)==len(mats)
    ntri=len(g.loop_triangles)
    assert ntri==sum(len(o.data.polygons) for o in selected)
    assert len(g.materials)<64 and ntri>10000
    # Local X = east, Y = north and Z = up before FBX handedness conversion.
    bb=[[round(f,6) for f in anchor.bound_box[n]] for n in [0,6]]
    rec={'triangles':ntri,'bounds_m':bb,'parts':len(selected),'slots':[m.name for m in g.materials]}
    catalog['assets'][label]=rec
    print('BAKED',label,len(selected),len(mats),ntri,bb,flush=True)
    r=bpy.ops.export_scene.fbx(filepath=str(out/(label+'.fbx')),use_selection=True,
        object_types={'MESH'},axis_forward='Y',axis_up='Z',bake_space_transform=True,
        apply_scale_options='FBX_SCALE_NONE',apply_unit_scale=True,global_scale=1,
        use_mesh_modifiers=False,mesh_smooth_type='FACE',use_triangles=True,
        use_custom_props=False,path_mode='RELATIVE',bake_anim=False,add_leaf_bones=False)
    assert 'FINISHED' in r
    bpy.data.objects.remove(anchor,do_unlink=True)

bpy.ops.wm.open_mainfile(filepath=str(rooms),load_ui=False)
sc=bpy.context.scene
for i,room in enumerate(sc.collection.children):
    sc.frame_set(i+1)
    obs=[o for o in room.all_objects if o.type=='MESH' and not o.hide_render]
    compact('SM_Stop%02d'%(i+1),obs,Vector((90*(i%3),90*(i//3),0)))

bpy.ops.wm.open_mainfile(filepath=str(ship),load_ui=False)
sc=bpy.context.scene;sc.frame_set(1)
obs=[o for c in list(sc.collection.children)[:3] for o in c.all_objects if o.type=='MESH' and not o.hide_render]
compact('SM_Petrel',obs,Vector((0,0,0)))
(out/'Materials.json').write_text(json.dumps(catalog,indent=1))
