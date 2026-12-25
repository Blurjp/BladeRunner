"""Run blender -b -t 6 --python-exit-code 1 -P export15.py [-- /tmp/model15.json]"""
import bpy as b
import math, json, subprocess, sys
from pathlib import Path
from mathutils import Matrix, Vector
root=Path(__file__).resolve().parent
raw=Path(sys.argv[sys.argv.index('--')+1]).read_bytes() if '--' in sys.argv else subprocess.check_output(['node',str(root/'model15.mjs')])
rooms=json.loads(raw)
assert len(rooms)==5
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
s=b.context.scene
s.name='SOUTH PORT   /   Five interiors'
s.unit_settings.system='METRIC'
s.render.engine='CYCLES'
s.render.resolution_x,s.render.resolution_y=1600,900
s.cycles.samples=128
s.cycles.sample_clamp_indirect=2
s.view_settings.exposure=.55
s.cycles.max_bounces=5
s.cycles.use_denoising=False
s.world=b.data.worlds.new('Harbour sky')
s.world.color=(.08,.15,.22)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.frame_start,s.frame_end=1,120
A=Matrix.Rotation(math.pi/2,4,'X')
cache={}
def shader(m):
    key=json.dumps(m,sort_keys=True)
    if key in cache:return cache[key]
    id=m.get('map')
    typ='Luminous' if m['glow'] else 'Alloy' if m['metal']>.5 else 'Surface'
    rgb=tuple(m['color'])+(1,)
    mat=b.data.materials.new(typ+(' / HF %02d'%id if id is not None else ' / '+''.join('%02X'%int(255*x**.4545) for x in rgb[:3])))
    cache[key]=mat
    mat.diffuse_color=rgb
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    p=nodes.get('Principled BSDF')
    def setv(k,v):p.inputs[k].default_value=v
    setv('Base Color',rgb);setv('Roughness',m['rough']);setv('Metallic',m['metal'])
    if m['alpha']<1:
        setv('Alpha',m['alpha']);setv('Transmission Weight',.4)
    if m['glow']:
        setv('Emission Color',rgb);setv('Emission Strength',.98 if id is not None else 3.3)
    if id is not None:
        im=b.data.images.load(str(root/'maps'/('%d.jpg'%id)),check_existing=True)
        if not im.packed_file:im.pack()
        tex=nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-840,280)
        tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1
        tint.location=(-445,280);tint.inputs[2].default_value=rgb
        link(tex.outputs[0],tint.inputs[1]);link(tint.outputs[0],p.inputs['Base Color'])
        if m['glow']:link(tint.outputs[0],p.inputs['Emission Color'])
        if m.get('bump'):
            bump=nodes.new('ShaderNodeBump');bump.location=(-380,-60)
            bump.inputs['Distance'].default_value=.018;bump.inputs['Strength'].default_value=.39
            link(tex.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    return mat
def add(name,data,group,world):
    obj=b.data.objects.new(name,data);group.objects.link(obj);obj.matrix_world=world
    return obj
def geo(row):
    kind=row['type']
    if kind=='Plane':
        return [(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)],[(0,1,2,3)]
    if kind=='Box':
        verts=[(x,y,z) for z in (-.5,.5) for x,y in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
        faces=[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
        return verts,faces
    if kind=='Cylinder':
        n=24
        verts=[(.5*math.cos(i*math.tau/n),.5*math.sin(i*math.tau/n),z) for z in (-.5,.5) for i in range(n)]
        faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        return verts,faces
    v,t=row['points'],row['tris']
    return [v[i:i+3] for i in range(0,len(v),3)],[t[i:i+3] for i in range(0,len(t),3)]
def item(row):
    w=offset@A@Matrix([row['world'][i:i+4] for i in range(0,16,4)]).transposed()
    kind=row['type']
    if kind=='Point':
        light=b.data.lights.new('Practical','POINT');light.energy=row['energy']*16.5;light.color=row['color'];light.shadow_soft_size=.47
        add('Practical',light,groups['Lighting'],w);return
    if kind=='Recorder':
        previous=set(b.data.objects)
        b.ops.import_scene.gltf(filepath=str(root/'Recorder.glb'))
        for ob in set(b.data.objects)-previous:
            for old in list(ob.users_collection):old.objects.unlink(ob)
            groups['Props'].objects.link(ob)
            if not ob.parent:ob.matrix_world=w@A.inverted()@ob.matrix_world
        return
    if kind in {'Box','Cylinder'}:w=w@A.inverted()
    pos,rot,size=w.decompose()
    w=Matrix.Translation(pos)@rot.to_matrix().to_4x4()
    mat=shader(row['mat'])
    sign=row['sign']
    zone='Signage' if sign else 'Lighting' if row['mat']['glow'] and 'map' not in row['mat'] else 'Architecture' if max(size)>4 or abs(pos.y)>5 or pos.z>3.4 else 'Props'
    name='Sign' if sign else 'Panel %02d'%row['mat']['map'] if 'map' in row['mat'] else kind
    mesh=b.data.meshes.new(name)
    v,f=geo(row)
    mesh.from_pydata([(x*size.x,y*size.y,z*size.z) for x,y,z in v],[],f)
    mesh.materials.append(mat)
    if kind=='Plane':
        u,v,x,y=row.get('uv',[1,1,0,0]);layer=mesh.uv_layers.new()
        for loop,coord in zip(layer.data,[(x,y),(x+u,y),(x+u,y+v),(x,y+v)]):loop.uv=coord
    if kind in {'Sphere','Torus','Cylinder'}:
        for poly in mesh.polygons:poly.use_smooth=kind!='Cylinder' or poly.index>1
    mesh.update()
    ob=add(name,mesh,groups[zone],w)
    if kind in {'Box','Cylinder'} and min(size)>.027:
        bevel=ob.modifiers.new('Edge radius','BEVEL')
        bevel.width=min(min(size)*.086,.016);bevel.segments=3;bevel.harden_normals=True
    if sign:
        for i,line in enumerate(sign['lines']):
            font=b.data.curves.new(line,'FONT')
            font.body=line;font.align_x='CENTER';font.align_y='CENTER'
            font.size=min(size.y*(.25 if i else .54),size.x/(len(line)*.77))
            font.extrude=.002
            font.materials.append(shader(dict(color=sign['ink'],rough=.5,metal=0,alpha=1,glow=True)))
            add(line,font,groups['Signage'],w@Matrix.Translation((0,(-.235 if i else .135)*size.y,.005)))
for i,room in enumerate(rooms):
    title='%02d   /   %s   /   %s'%(i+1,room['name'],room['site'])
    c=b.data.collections.new(title);s.collection.children.link(c)
    groups={}
    for category in ['Architecture','Props','Signage','Lighting','Camera']:
        sub=b.data.collections.new(room['name']+'  |  '+category)
        c.children.link(sub);groups[category]=sub
    X=i*16
    offset=Matrix.Translation((X,0,0))
    for row in room['items']:item(row)
    fill=b.data.lights.new(title,'AREA');fill.shape='DISK';fill.size=5.4;fill.energy=525;fill.color=(.71,.84,1)
    add('Overhead softbox',fill,groups['Lighting'],offset@Matrix.Translation((0,-.55,3.97)))
    cam=b.data.cameras.new(title);cam.lens=17;cam.clip_start=.025;cam.clip_end=35
    eye=Vector((X,-5.29,1.85));target=Vector((X,1.3,1.68))
    camera=add(room['name'],cam,groups['Camera'],Matrix.Translation(eye)@(target-eye).to_track_quat('-Z','Y').to_matrix().to_4x4())
    s.timeline_markers.new(room['name'],frame=1+24*i).camera=camera
    if i==0:s.camera=camera
s.frame_set(1)
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        sv=area.spaces.active
        sv.region_3d.view_perspective='CAMERA';sv.region_3d.view_camera_zoom=8
        sv.overlay.show_overlays=False
        sv.shading.color_type='MATERIAL'
        sv.shading.show_cavity=True
        sv.shading.cavity_type='BOTH'
b.ops.object.select_all(action='DESELECT')
b.data.texts.new('START HERE').write('SOUTH PORT / V15\n\nCamera cuts at frames 1 Last Cup, 25 Mercy, 49 Central, 73 Pier 6 and 97 Beacon FM.\nUse rendered view or F12 for the lit scene. The default solid view is for editing. Toggle overlays with the viewport icon.\nMetric scale. Interiors sit 16 m apart for editing. Each room has its own architecture, lights, editable signs, camera and props.\nHiggsfield image maps are embedded. The game characters, HUD and real-time reflection overlays are omitted. Cycles uses material reflections.\n')
for im in b.data.images:
    if im.source=='FILE' and not im.packed_file:im.pack()
b.ops.wm.save_as_mainfile(filepath=str(root/'South_Port_Interiors_V15.blend'),compress=True)
